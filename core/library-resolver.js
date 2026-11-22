/**
 * AIX Studio Pro 2027 - Advanced Library Resolver
 * Unpacks .aar archives, extracts internal classes.jar and libs/*.jar,
 * merges AndroidManifest permissions, and prepares clean classpath for javac and D8.
 */

const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

class LibraryResolver {
  constructor(stagingDir) {
    this.stagingDir = stagingDir;
    if (!fs.existsSync(stagingDir)) {
      fs.mkdirSync(stagingDir, { recursive: true });
    }
  }

  /**
   * Resolves a list of files or paths (both .jar and .aar)
   * @param {Array<string|{path: string, originalname: string}>} libraryInputs
   * @returns {{ jarPaths: string[], mergedPermissions: string[], details: object[] }}
   */
  resolve(libraryInputs = []) {
    const jarPaths = [];
    const mergedPermissions = new Set();
    const details = [];
    const seenStems = new Set();

    for (const item of libraryInputs) {
      const filePath = typeof item === 'string' ? item : item.path;
      const originalName = typeof item === 'object' && item.originalname ? item.originalname : path.basename(filePath);

      if (!fs.existsSync(filePath)) {
        continue;
      }

      const ext = path.extname(originalName).toLowerCase();
      const baseName = path.basename(originalName, ext);
      const cleanStem = baseName.replace(/-classes$/, '').toLowerCase();

      if (seenStems.has(cleanStem)) {
        continue;
      }
      seenStems.add(cleanStem);

      if (ext === '.jar') {
        const destJar = path.join(this.stagingDir, `${baseName}.jar`);
        fs.copyFileSync(filePath, destJar);
        jarPaths.push(destJar);

        // Inspect classes
        const classCount = this.countClassesInZip(destJar);
        details.push({
          name: originalName,
          type: 'JAR',
          classes: classCount,
          size: fs.statSync(destJar).size,
          path: destJar
        });
      } else if (ext === '.aar') {
        // Unpack AAR
        const aarZip = new AdmZip(filePath);
        const entries = aarZip.getEntries();
        let extractedClassesJar = null;
        const subJars = [];

        // 1. Extract classes.jar
        const classesEntry = entries.find(e => e.entryName === 'classes.jar');
        if (classesEntry) {
          const destName = `${baseName}-classes.jar`;
          const destPath = path.join(this.stagingDir, destName);
          fs.writeFileSync(destPath, classesEntry.getData());
          jarPaths.push(destPath);
          extractedClassesJar = destPath;
        }

        // 2. Extract any jars in libs/
        const libEntries = entries.filter(e => e.entryName.startsWith('libs/') && e.entryName.endsWith('.jar'));
        for (const libEntry of libEntries) {
          const subName = `${baseName}-${path.basename(libEntry.entryName)}`;
          const subPath = path.join(this.stagingDir, subName);
          fs.writeFileSync(subPath, libEntry.getData());
          jarPaths.push(subPath);
          subJars.push(subName);
        }

        // 3. Parse AndroidManifest.xml for permissions
        const manifestEntry = entries.find(e => e.entryName === 'AndroidManifest.xml');
        if (manifestEntry) {
          try {
            const manifestContent = manifestEntry.getData().toString('utf8');
            const permMatches = manifestContent.matchAll(/<uses-permission\s+[^>]*android:name="([^"]+)"/g);
            for (const match of permMatches) {
              mergedPermissions.add(match[1]);
            }
          } catch (err) {
            // Non-fatal manifest parse error
          }
        }

        const classCount = extractedClassesJar ? this.countClassesInZip(extractedClassesJar) : 0;
        details.push({
          name: originalName,
          type: 'AAR',
          unpackedClassesJar: extractedClassesJar ? path.basename(extractedClassesJar) : null,
          subJars,
          classes: classCount,
          size: fs.statSync(filePath).size
        });
      }
    }

    // Deduplicate individual class entries across all jars to prevent D8 'defined multiple times'
    const seenClassNames = new Set();
    const finalJarPaths = [];

    for (const jarPath of jarPaths) {
      try {
        const zip = new AdmZip(jarPath);
        const entries = zip.getEntries();
        let hasDuplicate = false;

        for (const e of entries) {
          if (!e.isDirectory && e.entryName.endsWith('.class')) {
            if (seenClassNames.has(e.entryName)) {
              hasDuplicate = true;
            }
          }
        }

        if (hasDuplicate) {
          const cleanZip = new AdmZip();
          let addedCount = 0;
          for (const e of entries) {
            if (!e.isDirectory && e.entryName.endsWith('.class')) {
              if (!seenClassNames.has(e.entryName)) {
                seenClassNames.add(e.entryName);
                cleanZip.addFile(e.entryName, e.getData(), e.comment, e.header.attr);
                addedCount++;
              }
            } else {
              cleanZip.addFile(e.entryName, e.getData(), e.comment, e.header.attr);
            }
          }
          if (addedCount > 0) {
            const cleanJarPath = path.join(this.stagingDir, `clean_${path.basename(jarPath)}`);
            fs.writeFileSync(cleanJarPath, cleanZip.toBuffer());
            finalJarPaths.push(cleanJarPath);
          }
        } else {
          for (const e of entries) {
            if (!e.isDirectory && e.entryName.endsWith('.class')) {
              seenClassNames.add(e.entryName);
            }
          }
          finalJarPaths.push(jarPath);
        }
      } catch (e) {
        finalJarPaths.push(jarPath);
      }
    }

    return {
      jarPaths: finalJarPaths,
      mergedPermissions: Array.from(mergedPermissions),
      details
    };
  }

  countClassesInZip(zipPath) {
    try {
      const stat = fs.statSync(zipPath);
      // Fast buffer scan for large JARs to avoid heavy AdmZip AST parse delay
      if (stat.size > 1024 * 1024) {
        const buf = fs.readFileSync(zipPath);
        let count = 0;
        let idx = 0;
        const needle = Buffer.from('.class');
        while ((idx = buf.indexOf(needle, idx)) !== -1) {
          count++;
          idx += 6;
        }
        return count;
      }
      const zip = new AdmZip(zipPath);
      return zip.getEntries().filter(e => e.entryName.endsWith('.class')).length;
    } catch {
      return 0;
    }
  }
}

module.exports = LibraryResolver;
