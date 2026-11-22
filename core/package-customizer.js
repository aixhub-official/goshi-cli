/**
 * AIX Studio Pro 2027 - Advanced Package & Class Customizer
 * Automatically derives PascalCase class name from package name's last dot segment,
 * refactors Java source AST tokens, constructors, class declarations, and updates project structure.
 */

const fs = require('fs');
const path = require('path');

/**
 * Derives valid Java Class Name from package name.
 * Rule: Extract segment after the last dot, ensure first letter is capitalized (PascalCase).
 * Examples:
 *   aixhub.store.customdesignlistview -> Customdesignlistview
 *   aixhub.store.CustomDesignListView -> CustomDesignListView
 *   yt.DeepHost.EXO_Player            -> EXO_Player
 *   com.example.videoplayer           -> Videoplayer
 *   myextension                       -> Myextension
 */
function deriveClassNameFromPackage(packageName) {
  if (!packageName || typeof packageName !== 'string') {
    return 'Extension';
  }

  const trimmed = packageName.trim();
  if (!trimmed) {
    return 'Extension';
  }

  const lastDotIdx = trimmed.lastIndexOf('.');
  let segment = lastDotIdx !== -1 ? trimmed.substring(lastDotIdx + 1).trim() : trimmed;

  // Clean illegal Java identifier characters
  segment = segment.replace(/[^a-zA-Z0-9_]/g, '');
  if (!segment) {
    segment = 'Extension';
  }

  // Ensure first character is not a digit
  if (/^[0-9]/.test(segment)) {
    segment = 'Ext' + segment;
  }

  // Ensure first letter is capitalized
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

/**
 * Normalizes package name to lowercase valid Java package format.
 */
function normalizePackageName(packageName) {
  if (!packageName || typeof packageName !== 'string') {
    return 'com.aixhub.extension';
  }
  let pkg = packageName.trim().replace(/[^a-zA-Z0-9_.]/g, '_').replace(/\.+/g, '.');
  pkg = pkg.replace(/^\.+|\.+$/g, '');
  return pkg || 'com.aixhub.extension';
}

/**
 * Refactors Java source code to use newPackage and newClassName.
 */
function refactorJavaSource(sourceCode, newPackage, newClassName) {
  if (!sourceCode || typeof sourceCode !== 'string') {
    return {
      success: false,
      error: 'Invalid or empty source code provided.',
      code: sourceCode || ''
    };
  }

  const cleanPackage = normalizePackageName(newPackage);
  const cleanClassName = newClassName || deriveClassNameFromPackage(cleanPackage);

  let code = sourceCode;

  // 1. Detect existing package declaration
  let oldPackage = null;
  const pkgMatch = code.match(/^\s*package\s+([a-zA-Z0-9_.]+)\s*;/m);
  if (pkgMatch) {
    oldPackage = pkgMatch[1].trim();
    code = code.replace(/^\s*package\s+[a-zA-Z0-9_.]+\s*;/m, `package ${cleanPackage};`);
  } else {
    code = `package ${cleanPackage};\n\n` + code;
  }

  // 2. Detect existing class name
  let oldClassName = null;
  const classMatch = code.match(/public\s+class\s+([A-Za-z0-9_]+)/);
  if (classMatch) {
    oldClassName = classMatch[1].trim();
  } else {
    // Check if class is declared without public modifier
    const anyClassMatch = code.match(/class\s+([A-Za-z0-9_]+)/);
    if (anyClassMatch) {
      oldClassName = anyClassMatch[1].trim();
    }
  }

  if (!oldClassName) {
    return {
      success: true,
      oldPackage,
      newPackage: cleanPackage,
      oldClassName: cleanClassName,
      newClassName: cleanClassName,
      code
    };
  }

  // If old class name equals new class name, no rename needed for class tokens
  if (oldClassName === cleanClassName) {
    return {
      success: true,
      oldPackage,
      newPackage: cleanPackage,
      oldClassName,
      newClassName: cleanClassName,
      code
    };
  }

  // 3. Replace public class <OldClass> with public class <NewClass>
  code = code.replace(new RegExp(`\\bpublic\\s+class\\s+${oldClassName}\\b`, 'g'), `public class ${cleanClassName}`);
  code = code.replace(new RegExp(`\\bclass\\s+${oldClassName}\\b`, 'g'), `class ${cleanClassName}`);

  // 4. Replace constructors: public <OldClass>(...)
  code = code.replace(new RegExp(`\\bpublic\\s+${oldClassName}\\s*\\(`, 'g'), `public ${cleanClassName}(`);

  // 5. Replace references: <OldClass>.class, <OldClass>.this, (<OldClass>), new <OldClass>(
  code = code.replace(new RegExp(`\\b${oldClassName}\\.class\\b`, 'g'), `${cleanClassName}.class`);
  code = code.replace(new RegExp(`\\b${oldClassName}\\.this\\b`, 'g'), `${cleanClassName}.this`);
  code = code.replace(new RegExp(`\\(${oldClassName}\\)`, 'g'), `(${cleanClassName})`);
  code = code.replace(new RegExp(`\\bnew\\s+${oldClassName}\\s*\\(`, 'g'), `new ${cleanClassName}(`);

  return {
    success: true,
    oldPackage,
    newPackage: cleanPackage,
    oldClassName,
    newClassName: cleanClassName,
    code
  };
}

/**
 * Refactors an entire saved project folder in projects/<projectName>
 */
function refactorProject(projectDir, newPackage, customClassName = null) {
  if (!fs.existsSync(projectDir)) {
    throw new Error(`Project directory does not exist: ${projectDir}`);
  }

  const cleanPackage = normalizePackageName(newPackage);
  const cleanClassName = customClassName || deriveClassNameFromPackage(cleanPackage);
  const srcDir = fs.existsSync(path.join(projectDir, 'src')) ? path.join(projectDir, 'src') : projectDir;

  // Find all .java files recursively
  const getAllJavaFiles = (dir) => {
    let results = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        results = results.concat(getAllJavaFiles(full));
      } else if (ent.isFile() && ent.name.endsWith('.java')) {
        results.push(full);
      }
    }
    return results;
  };

  const javaFiles = getAllJavaFiles(srcDir);
  if (javaFiles.length === 0) {
    throw new Error(`No Java files found in ${projectDir}`);
  }

  let mainFile = null;
  let mainOldClassName = null;
  const refactoredFiles = [];

  // 1. Identify main component file (contains @DesignerComponent)
  for (const jf of javaFiles) {
    const content = fs.readFileSync(jf, 'utf8');
    if (content.includes('@DesignerComponent')) {
      mainFile = jf;
      const m = content.match(/public\s+class\s+([A-Za-z0-9_]+)/);
      if (m) mainOldClassName = m[1].trim();
      break;
    }
  }

  if (!mainFile && javaFiles.length > 0) {
    mainFile = javaFiles[0];
    const m = fs.readFileSync(mainFile, 'utf8').match(/public\s+class\s+([A-Za-z0-9_]+)/);
    if (m) mainOldClassName = m[1].trim();
  }

  // 2. Refactor main file and place it in the new package directory structure
  const packageSubdir = cleanPackage.replace(/\./g, path.sep);
  const targetDir = path.join(srcDir, packageSubdir);
  fs.mkdirSync(targetDir, { recursive: true });

  const mainTargetFile = path.join(targetDir, `${cleanClassName}.java`);

  for (const jf of javaFiles) {
    const rawCode = fs.readFileSync(jf, 'utf8');
    const isMain = (jf === mainFile);

    if (isMain) {
      const refactored = refactorJavaSource(rawCode, cleanPackage, cleanClassName);
      fs.writeFileSync(mainTargetFile, refactored.code, 'utf8');
      if (path.resolve(jf) !== path.resolve(mainTargetFile)) {
        try { fs.unlinkSync(jf); } catch (e) {}
      }
      refactoredFiles.push({
        path: path.relative(srcDir, mainTargetFile).replace(/\\/g, '/'),
        oldName: path.basename(jf),
        newName: `${cleanClassName}.java`,
        isMain: true
      });
    } else {
      // Helper file: update package and any references to mainOldClassName
      let helperCode = rawCode;
      const pkgMatch = helperCode.match(/^\s*package\s+([a-zA-Z0-9_.]+)\s*;/m);
      if (pkgMatch) {
        helperCode = helperCode.replace(/^\s*package\s+[a-zA-Z0-9_.]+\s*;/m, `package ${cleanPackage};`);
      }
      if (mainOldClassName && mainOldClassName !== cleanClassName) {
        helperCode = helperCode.replace(new RegExp(`\\b${mainOldClassName}\\b`, 'g'), cleanClassName);
      }
      const helperTarget = path.join(targetDir, path.basename(jf));
      fs.writeFileSync(helperTarget, helperCode, 'utf8');
      if (path.resolve(jf) !== path.resolve(helperTarget)) {
        try { fs.unlinkSync(jf); } catch (e) {}
      }
      refactoredFiles.push({
        path: path.relative(srcDir, helperTarget).replace(/\\/g, '/'),
        oldName: path.basename(jf),
        newName: path.basename(jf),
        isMain: false
      });
    }
  }

  // 3. Clean up empty old directory trees if any
  const cleanEmptyDirs = (dir) => {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const it of items) {
      const full = path.join(dir, it);
      if (fs.statSync(full).isDirectory()) {
        cleanEmptyDirs(full);
      }
    }
    if (dir !== srcDir && fs.readdirSync(dir).length === 0) {
      try { fs.rmdirSync(dir); } catch (e) {}
    }
  };
  cleanEmptyDirs(srcDir);

  // 4. Update goshi.yml / fast.yml
  const goshiYmlPath = path.join(projectDir, 'goshi.yml');
  const fastYmlPath = path.join(projectDir, 'fast.yml');
  const ymlTarget = fs.existsSync(goshiYmlPath) ? goshiYmlPath : (fs.existsSync(fastYmlPath) ? fastYmlPath : null);
  if (ymlTarget) {
    try {
      let yml = fs.readFileSync(ymlTarget, 'utf8');
      yml = yml.replace(/^name:\s*.*$/m, `name: ${cleanClassName}`);
      fs.writeFileSync(ymlTarget, yml, 'utf8');
    } catch (e) {}
  }

  return {
    success: true,
    newPackage: cleanPackage,
    newClassName: cleanClassName,
    mainFileName: `${cleanClassName}.java`,
    refactoredFiles
  };
}

module.exports = {
  deriveClassNameFromPackage,
  normalizePackageName,
  refactorJavaSource,
  refactorProject
};

