/**
 * AIX Studio Pro 2027 - Advanced Smart Library Manager & Auto-Downloader
 * Searches across local dependencies, 1,080+ curated catalog, and live Maven Central API.
 * Downloads remote .jar & .aar libraries with live percentage and byte progress streaming.
 */

const fs = require('fs');
const path = require('path');
const { downloadMavenArtifact, searchMavenCentral, resolveMavenVersion } = require('./maven-downloader');

class SmartLibraryManager {
  constructor(baseDir) {
    this.baseDir = baseDir || path.resolve(__dirname, '..');
    this.localDepDir = path.join(this.baseDir, 'lib', 'dependencies');
    this.localAxDir = path.join(this.baseDir, 'lib', 'androidx');
    this.cacheDir = path.join(this.baseDir, 'lib', 'cache');
    this.catalogDataPath = path.join(this.baseDir, 'public', 'libraries-data.js');

    this.catalog = null;
    this.flatCatalog = null;
    this.initCatalog();
  }

  /**
   * Initializes and flattens the 1,080+ libraries catalog for ultra-fast in-memory search
   */
  initCatalog() {
    try {
      if (fs.existsSync(this.catalogDataPath)) {
        const rawContent = fs.readFileSync(this.catalogDataPath, 'utf8');
        const jsonStr = rawContent.replace(/^\s*window\.AIX_LIBRARIES_CATALOG\s*=\s*/, '').replace(/;\s*$/, '');
        this.catalog = JSON.parse(jsonStr);

        this.flatCatalog = [];
        for (const cat of this.catalog) {
          if (Array.isArray(cat.libs)) {
            for (const lib of cat.libs) {
              this.flatCatalog.push({
                ...lib,
                categoryName: cat.name,
                categoryIcon: cat.icon || '📦'
              });
            }
          }
        }
      } else {
        this.flatCatalog = [];
      }
    } catch (err) {
      console.error('Failed to load libraries-data.js catalog:', err.message);
      this.flatCatalog = [];
    }
  }

  /**
   * Searches local pre-bundled directories, curated catalog, coordinates, and Maven Central
   */
  async search(query, limit = 25) {
    if (!this.flatCatalog) this.initCatalog();

    const q = (query || '').trim().toLowerCase();
    const results = [];
    const seenIds = new Set();

    // 1. Direct Maven Coordinate check (e.g. androidx.recyclerview:recyclerview:1.2.1)
    const isCoordinate = q.includes(':');
    if (isCoordinate) {
      const parts = q.split(':');
      const groupId = parts[0].trim();
      const artifactId = parts[1] ? parts[1].trim() : '';
      const ver = parts[2] ? parts[2].trim() : '';

      results.push({
        id: `custom-${artifactId || 'lib'}`,
        name: artifactId || q,
        pkg: `${groupId}:${artifactId}`,
        groupId,
        artifactId,
        version: ver || 'latest',
        format: 'JAR/AAR',
        desc: `Custom Maven Artifact (${q}) ready for direct auto-download`,
        source: 'maven-direct',
        icon: '⚡',
        isDirectCoordinate: true,
        score: 150
      });
      seenIds.add(`custom-${artifactId || 'lib'}`);
    }

    // 2. Scan Local Files (lib/dependencies & lib/androidx)
    const localMatches = this.scanLocalFiles(q);
    for (const lm of localMatches) {
      if (!seenIds.has(lm.id)) {
        results.push(lm);
        seenIds.add(lm.id);
      }
    }

    // 3. Search in 1,080+ Curated Catalog
    if (this.flatCatalog) {
      for (const item of this.flatCatalog) {
        if (seenIds.has(item.id)) continue;

        let score = 0;
        const idLower = (item.id || '').toLowerCase();
        const nameLower = (item.name || '').toLowerCase();
        const pkgLower = (item.pkg || '').toLowerCase();
        const descLower = (item.desc || '').toLowerCase();

        if (idLower === q || nameLower === q || pkgLower === q) {
          score += 100;
        } else if (idLower.startsWith(q) || nameLower.startsWith(q) || pkgLower.startsWith(q)) {
          score += 50;
        } else if (idLower.includes(q) || nameLower.includes(q) || pkgLower.includes(q)) {
          score += 30;
        } else if (descLower.includes(q)) {
          score += 10;
        }

        if (score > 0 || !q) {
          results.push({
            id: item.id,
            name: item.name,
            pkg: item.pkg || item.id,
            version: item.version || '1.0.0',
            format: (item.format || 'JAR').toUpperCase(),
            desc: item.desc || '',
            category: item.categoryName,
            icon: item.icon || item.categoryIcon || '📦',
            source: 'catalog',
            score
          });
          seenIds.add(item.id);
        }

        if (results.length >= limit * 2) break;
      }
    }

    // 4. Online Search on Maven Central (if query provided and not too short)
    if (q && q.length >= 3 && results.length < limit) {
      try {
        const mavenHits = await searchMavenCentral(q);
        for (const mh of mavenHits) {
          if (!seenIds.has(mh.id) && !seenIds.has(mh.pkg)) {
            results.push({
              ...mh,
              score: 25,
              icon: '🌐'
            });
            seenIds.add(mh.id);
            seenIds.add(mh.pkg);
          }
        }
      } catch (err) {
        // Non-fatal if offline
      }
    }

    results.sort((a, b) => (b.score || 0) - (a.score || 0));
    return results.slice(0, limit);
  }

  /**
   * Intelligently parses raw library strings, filenames, and Maven coordinates
   */
  parseQuery(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (trimmed.includes(':')) {
      const parts = trimmed.split(':');
      return {
        raw: trimmed,
        isCoordinate: true,
        groupId: parts[0].trim(),
        artifactId: parts[1] ? parts[1].trim() : '',
        version: parts[2] ? parts[2].trim() : null,
        baseName: parts[1] ? parts[1].trim() : trimmed,
        clean: parts[1] ? parts[1].trim() : trimmed,
        format: (parts[3] || 'JAR').toUpperCase()
      };
    }

    let clean = trimmed;
    let format = null;
    if (/\.jar$/i.test(clean)) {
      format = 'JAR';
      clean = clean.replace(/\.jar$/i, '');
    } else if (/\.aar$/i.test(clean)) {
      format = 'AAR';
      clean = clean.replace(/\.aar$/i, '');
    }

    const verMatch = clean.match(/^(.+?)[-_]([0-9]+(?:\.[0-9]+)*(?:[_\.\-][a-zA-Z0-9\.\-]+)?)$/);
    let baseName = clean;
    let version = null;
    if (verMatch) {
      baseName = verMatch[1];
      version = verMatch[2];
    }

    return {
      raw: trimmed,
      clean,
      baseName,
      version,
      format: format || 'JAR'
    };
  }

  /**
   * Scans ALL local library folders, projects, tools, and cache for matching .jar & .aar files
   */
  scanLocalFiles(query) {
    const parsed = this.parseQuery(query);
    if (!parsed) return [];

    const matches = [];
    const seenPaths = new Set();

    const searchFolders = [
      { dir: this.localDepDir, label: 'Dependencies' },
      { dir: this.localAxDir, label: 'AndroidX' },
      { dir: this.cacheDir, label: 'Local Cache' },
      { dir: path.join(this.baseDir, 'lib'), label: 'Studio Lib' },
      { dir: path.join(this.baseDir, 'lib', 'tools'), label: 'Studio Tools' }
    ];

    // Add all project libs/ and deps/ folders
    const projectsDir = path.join(this.baseDir, 'projects');
    if (fs.existsSync(projectsDir)) {
      try {
        const pList = fs.readdirSync(projectsDir);
        for (const p of pList) {
          const pLibs = path.join(projectsDir, p, 'libs');
          const pDeps = path.join(projectsDir, p, 'deps');
          if (fs.existsSync(pLibs)) searchFolders.push({ dir: pLibs, label: `Project: ${p}/libs` });
          if (fs.existsSync(pDeps)) searchFolders.push({ dir: pDeps, label: `Project: ${p}/deps` });
        }
      } catch (e) {}
    }

    // Add scratch workspace if present
    const scratchDir = path.join(this.baseDir, 'scratch');
    if (fs.existsSync(scratchDir)) {
      searchFolders.push({ dir: scratchDir, label: 'Scratch Workspace' });
    }

    const qRaw = parsed.raw.toLowerCase();
    const qClean = parsed.clean.toLowerCase();
    const qBase = parsed.baseName.toLowerCase();

    for (const sf of searchFolders) {
      if (!fs.existsSync(sf.dir)) continue;
      try {
        const files = fs.readdirSync(sf.dir);
        for (const f of files) {
          if (!f.endsWith('.jar') && !f.endsWith('.aar')) continue;
          const fullPath = path.join(sf.dir, f);
          if (seenPaths.has(fullPath)) continue;

          const fLower = f.toLowerCase();
          const cleanF = fLower.replace(/\.(jar|aar)$/i, '');
          const ext = f.endsWith('.aar') ? 'AAR' : 'JAR';

          let score = 0;
          if (fLower === qRaw) {
            score = 250; // Exact filename match (e.g. extension-rtmp-2.19.1.jar)
          } else if (cleanF === qClean) {
            score = 200; // Exact base+version match
          } else if (cleanF === qBase) {
            score = 160; // Exact artifact match
          } else if (cleanF.startsWith(`${qBase}-`) || cleanF.startsWith(`${qBase}_`)) {
            score = 130; // Prefix match with version
          } else if (cleanF.includes(qBase) && qBase.length >= 3) {
            score = 80; // Partial contains match
          }

          if (score > 0) {
            seenPaths.add(fullPath);
            matches.push({
              id: `local-${cleanF}-${path.basename(sf.dir)}`,
              name: cleanF,
              pkg: `local:${cleanF}`,
              version: parsed.version || 'Local',
              format: ext,
              desc: `Found in ${sf.label} (${f})`,
              localPath: fullPath,
              fileName: f,
              source: 'local',
              icon: '📂',
              score
            });
          }
        }
      } catch (e) {}
    }

    matches.sort((a, b) => b.score - a.score);
    return matches;
  }

  /**
   * Advanced Smart Downloader with real-time progress callbacks
   */
  async smartDownload({ projectName, query, pkg, version, format, name, onProgress = null }) {
    if (!projectName) {
      throw new Error('Project name is required to attach library.');
    }

    const report = (data) => {
      if (typeof onProgress === 'function') {
        onProgress(data);
      }
    };

    const rawInput = query || name || pkg || '';
    const parsed = this.parseQuery(rawInput);
    const searchTarget = parsed ? parsed.raw : rawInput;

    report({ step: 'init', percent: 5, message: `🔍 Searching local workspace & repositories for "${searchTarget}"...` });

    const projectsDir = path.join(this.baseDir, 'projects');
    const projDir = path.join(projectsDir, path.basename(projectName));
    if (!fs.existsSync(projDir)) {
      throw new Error(`Project directory not found: ${projDir}`);
    }

    const libsDir = path.join(projDir, 'libs');
    if (!fs.existsSync(libsDir)) {
      fs.mkdirSync(libsDir, { recursive: true });
    }

    // 1. Universal Local Search across ALL projects and lib folders
    const localMatches = this.scanLocalFiles(searchTarget);
    if (localMatches.length > 0) {
      const bestLocal = localMatches[0];
      if (bestLocal.localPath && fs.existsSync(bestLocal.localPath)) {
        report({
          step: 'local_found',
          percent: 50,
          message: `📂 Found library in ${bestLocal.desc}. Attaching to project...`
        });
        const dest = path.join(libsDir, bestLocal.fileName);
        if (!fs.existsSync(dest) || fs.statSync(dest).size !== fs.statSync(bestLocal.localPath).size) {
          fs.copyFileSync(bestLocal.localPath, dest);
        }
        report({ step: 'done', percent: 100, message: `✅ Successfully attached ${bestLocal.fileName} into projects/${projectName}/libs/!` });
        return {
          success: true,
          added: [bestLocal.fileName],
          name: bestLocal.name,
          source: 'local-workspace',
          format: bestLocal.format,
          destPath: dest
        };
      }
    }

    // 2. Catalog & Maven Coordinate Search
    let targetPkg = pkg || (parsed && parsed.isCoordinate ? `${parsed.groupId}:${parsed.artifactId}` : null);
    let targetVersion = version || (parsed ? parsed.version : null);
    let targetFormat = (format || (parsed ? parsed.format : 'JAR')).toUpperCase();
    let targetName = name || (parsed ? parsed.clean : searchTarget);

    const searchHits = await this.search(searchTarget, 10);
    if (searchHits.length > 0) {
      for (const hit of searchHits) {
        if (hit.localPath && fs.existsSync(hit.localPath)) {
          report({ step: 'local_found', percent: 60, message: `📂 Found pre-bundled library (${hit.fileName}). Copying to project...` });
          const dest = path.join(libsDir, hit.fileName);
          if (!fs.existsSync(dest) || fs.statSync(dest).size !== fs.statSync(hit.localPath).size) {
            fs.copyFileSync(hit.localPath, dest);
          }
          report({ step: 'done', percent: 100, message: `✅ Successfully attached ${hit.fileName} to project libs/!` });
          return {
            success: true,
            added: [hit.fileName],
            name: hit.name,
            source: 'local',
            format: hit.format,
            destPath: dest
          };
        }
      }

      const topHit = searchHits[0];
      if (!targetPkg) targetPkg = topHit.pkg;
      if (!targetVersion || targetVersion === 'latest') targetVersion = topHit.version;
      if (!targetFormat) targetFormat = topHit.format;
      if (!targetName) targetName = topHit.name;
    }

    // 3. Online Download via Multi-Repository Maven Engine
    const finalDownloadTarget = targetPkg || (parsed ? parsed.clean : searchTarget);
    report({
      step: 'download_init',
      percent: 20,
      message: `🌐 Searching Maven Central, Google Maven & JitPack for "${finalDownloadTarget}"...`
    });

    try {
      const downloadedPath = await downloadMavenArtifact({
        pkg: finalDownloadTarget,
        version: targetVersion,
        format: targetFormat,
        cacheDir: this.cacheDir,
        onProgress: (p) => {
          const dlPercent = p.percent !== null ? (20 + Math.round(p.percent * 0.7)) : 50;
          const recKb = Math.round((p.receivedBytes || 0) / 1024);
          const totKb = p.totalBytes ? Math.round(p.totalBytes / 1024) : null;
          const sizeMsg = totKb ? `${recKb} KB / ${totKb} KB (${p.percent}%)` : `${recKb} KB downloaded`;
          report({
            step: 'downloading',
            percent: dlPercent,
            message: `📥 Downloading from repository: ${sizeMsg}`,
            receivedBytes: p.receivedBytes,
            totalBytes: p.totalBytes,
            percentNum: p.percent
          });
        }
      });

      report({ step: 'saving', percent: 95, message: `📦 Finalizing and copying ${path.basename(downloadedPath)} to project libs/...` });

      const dest = path.join(libsDir, path.basename(downloadedPath));
      if (!fs.existsSync(dest) || fs.statSync(dest).size !== fs.statSync(downloadedPath).size) {
        fs.copyFileSync(downloadedPath, dest);
      }

      report({ step: 'done', percent: 100, message: `✅ Successfully downloaded and attached ${path.basename(downloadedPath)}!` });

      return {
        success: true,
        added: [path.basename(downloadedPath)],
        name: targetName || targetPkg,
        source: 'maven-online',
        format: targetFormat,
        destPath: dest
      };
    } catch (dlErr) {
      throw new Error(`Could not find or download library "${searchTarget}": ${dlErr.message}`);
    }
  }

  /**
   * Backward-compatible resolveAndAdd wrapper
   */
  async resolveAndAdd(options) {
    return this.smartDownload(options);
  }
}

module.exports = SmartLibraryManager;
