/**
 * AIX STUDIO PRO 2027 - GLOBAL LIBRARY VERSION SENTINEL & AUTO-UPDATER
 * Automatically checks all attached libraries (.jar & .aar) in projects against 
 * Maven Central, Google Maven, and the 1,080+ Curated Catalog for the latest releases in the world.
 * Provides safe 1-Click upgrades with 100% automated backup preservation.
 * 
 * Created for Abid Ali Bhatti • AIX Hub Store 2027 • https://aixhub.store
 */

const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');
const mavenDownloader = require('./maven-downloader');
const KNOWN_FRAMEWORKS = (mavenDownloader && mavenDownloader.KNOWN_FRAMEWORKS) ? mavenDownloader.KNOWN_FRAMEWORKS : {};
const resolveMavenVersion = mavenDownloader ? mavenDownloader.resolveMavenVersion : null;
const searchMavenCentral = mavenDownloader ? mavenDownloader.searchMavenCentral : null;
const downloadMavenArtifact = mavenDownloader ? mavenDownloader.downloadMavenArtifact : null;

class LibraryUpdater {
  constructor(baseDir) {
    this.baseDir = baseDir || path.resolve(__dirname, '..');
    this.projectsDir = path.join(this.baseDir, 'projects');
    this.localDepDir = path.join(this.baseDir, 'lib', 'dependencies');
    this.localAxDir = path.join(this.baseDir, 'lib', 'androidx');
    this.cacheDir = path.join(this.baseDir, 'lib', 'cache');
    this.catalogDataPath = path.join(this.baseDir, 'public', 'libraries-data.js');

    this.frameworks = (typeof KNOWN_FRAMEWORKS === 'object' && KNOWN_FRAMEWORKS !== null) ? KNOWN_FRAMEWORKS : {};
    this.catalogMap = new Map();
    this.initCatalogMap();
  }

  /**
   * Index libraries-data.js catalog into an in-memory Map for instant resolution
   */
  initCatalogMap() {
    try {
      if (fs.existsSync(this.catalogDataPath)) {
        const rawContent = fs.readFileSync(this.catalogDataPath, 'utf8');
        const jsonStr = rawContent.replace(/^\s*window\.AIX_LIBRARIES_CATALOG\s*=\s*/, '').replace(/;\s*$/, '');
        const catalog = JSON.parse(jsonStr);
        for (const cat of catalog) {
          if (Array.isArray(cat.libs)) {
            for (const lib of cat.libs) {
              const cleanId = (lib.id || '').toLowerCase();
              const cleanName = (lib.name || '').toLowerCase();
              this.catalogMap.set(cleanId, lib);
              this.catalogMap.set(cleanName, lib);
              if (lib.pkg) {
                this.catalogMap.set(lib.pkg.toLowerCase(), lib);
                const aName = lib.pkg.split(':')[1];
                if (aName) this.catalogMap.set(aName.toLowerCase(), lib);
              }
            }
          }
        }
      }
    } catch (e) {
      console.error('LibraryUpdater: Failed to parse catalog:', e.message);
    }
  }

  /**
   * Semantic Version Comparator (v1 vs v2)
   * Returns:
   *   1 if v1 > v2
   *  -1 if v1 < v2 (v2 is newer)
   *   0 if equal
   */
  static compareSemVer(v1, v2) {
    if (!v1 && !v2) return 0;
    if (!v1) return -1;
    if (!v2) return 1;

    const clean = v => String(v).replace(/^v/i, '').trim();
    const s1 = clean(v1);
    const s2 = clean(v2);

    if (s1 === s2) return 0;

    const p1 = s1.split(/[\.-]/).map(x => isNaN(x) ? x : parseInt(x, 10));
    const p2 = s2.split(/[\.-]/).map(x => isNaN(x) ? x : parseInt(x, 10));
    const len = Math.max(p1.length, p2.length);

    for (let i = 0; i < len; i++) {
      const a = p1[i] !== undefined ? p1[i] : 0;
      const b = p2[i] !== undefined ? p2[i] : 0;
      if (typeof a === 'number' && typeof b === 'number') {
        if (a > b) return 1;
        if (a < b) return -1;
      } else {
        const sa = String(a).toLowerCase();
        const sb = String(b).toLowerCase();
        if (sa > sb) return 1;
        if (sa < sb) return -1;
      }
    }
    return 0;
  }

  /**
   * Robust parser for library filename to extract base clean name and semantic version,
   * intelligently stripping backup suffixes, timestamps, copy numbers, etc.
   */
  static parseArtifactNameAndVersion(baseName) {
    if (!baseName) return { cleanName: '', parsedVersion: null };
    // 1. Strip known backup, timestamp, and copy tags
    let s = baseName
      .replace(/[-_](backup|bak|old|copy)[-_0-9]*/gi, '')
      .replace(/\s*\(\d+\)$/, '')
      .replace(/[-_]\d{10,}$/, '') // strip standalone timestamps like _1794911236192
      .trim();

    let cleanName = s;
    let parsedVersion = null;

    // 2. Pattern: name-1.2.3 or name_1.2.3 or name-1.2.3-release
    const vMatch = s.match(/^(.+?)[-_]([0-9]+(?:\.[0-9]+)*(?:[_\.\-][a-zA-Z0-9]+)?)$/);
    if (vMatch) {
      cleanName = vMatch[1];
      parsedVersion = vMatch[2];
    }

    cleanName = cleanName.replace(/[-_]+$/, '').trim();
    return { cleanName, parsedVersion };
  }

  /**
   * Inspects a .jar or .aar file to extract real Maven metadata (groupId, artifactId, version)
   */
  inspectArtifactMetadata(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const fileName = path.basename(filePath);
    const baseName = path.basename(filePath, ext);

    const { cleanName, parsedVersion } = LibraryUpdater.parseArtifactNameAndVersion(baseName);
    let parsedName = cleanName;

    let meta = {
      fileName,
      cleanName: parsedName,
      currentVersion: parsedVersion,
      format: ext.replace('.', '').toUpperCase(),
      groupId: null,
      artifactId: null,
      source: 'filename'
    };

    // Skip internal runtime jars (e.g. MyComp-runtime.jar)
    if (fileName.endsWith('-runtime.jar') || fileName.endsWith('-support.jar')) {
      meta.isInternalRuntime = true;
      return meta;
    }

    // Inspect inside ZIP for authentic META-INF/maven/.../pom.properties
    try {
      const zip = new AdmZip(filePath);
      const entries = zip.getEntries();
      const pomPropsEntry = entries.find(e => e.entryName.startsWith('META-INF/maven/') && e.entryName.endsWith('pom.properties'));
      if (pomPropsEntry) {
        const txt = zip.readAsText(pomPropsEntry);
        const gMatch = txt.match(/^groupId\s*=\s*([^\r\n]+)/m);
        const aMatch = txt.match(/^artifactId\s*=\s*([^\r\n]+)/m);
        const vMatchPom = txt.match(/^version\s*=\s*([^\r\n]+)/m);

        if (gMatch) meta.groupId = gMatch[1].trim();
        if (aMatch) meta.artifactId = aMatch[1].trim();
        if (vMatchPom && !meta.currentVersion) meta.currentVersion = vMatchPom[1].trim();
        meta.source = 'pom.properties';
      }
    } catch (e) {
      // Non-fatal if zip cannot be read
    }

    // Lookup KNOWN_FRAMEWORKS if groupId/artifactId not discovered
    const cleanKey = parsedName.toLowerCase();
    const frameworks = this.frameworks || {};

    // 1. Specific Google Play Billing & Android Ecosystem Sentinel Recognition
    if (!meta.groupId) {
      if (cleanKey === 'billing' || cleanKey === 'playbilling' || cleanKey === 'billingclient' || cleanKey === 'play-billing' || cleanKey === 'google-billing' || cleanKey.startsWith('billing-')) {
        meta.groupId = 'com.android.billingclient';
        meta.artifactId = 'billing';
        meta.source = 'play_billing_sentinel';
      }
    }

    // 2. Inspect ZIP entries for bytecode package or AndroidManifest if still unknown
    if (!meta.groupId) {
      try {
        const zip = new AdmZip(filePath);
        const entries = zip.getEntries();
        
        // A) AndroidManifest.xml package attribute
        const manifestEntry = entries.find(e => e.entryName === 'AndroidManifest.xml');
        if (manifestEntry) {
          const mTxt = zip.readAsText(manifestEntry);
          const pkgMatch = mTxt.match(/package\s*=\s*["']([^"']+)["']/);
          if (pkgMatch && pkgMatch[1]) {
            const pkgName = pkgMatch[1].trim();
            if (pkgName === 'com.android.billingclient') {
              meta.groupId = 'com.android.billingclient';
              meta.artifactId = 'billing';
              meta.source = 'aar_manifest';
            } else if (pkgName.startsWith('com.google.android.gms.')) {
              meta.groupId = 'com.google.android.gms';
              meta.artifactId = cleanKey.includes('play-services') ? cleanKey : `play-services-${cleanKey}`;
              meta.source = 'aar_manifest';
            }
          }
        }

        // B) Classes package paths
        if (!meta.groupId) {
          const entryNames = entries.map(e => e.entryName);
          if (entryNames.some(e => e.startsWith('com/android/billingclient/'))) {
            meta.groupId = 'com.android.billingclient';
            meta.artifactId = 'billing';
            meta.source = 'bytecode_package';
          }
        }
      } catch (e) {}
    }

    // 3. Lookup KNOWN_FRAMEWORKS
    if (!meta.groupId && frameworks[cleanKey]) {
      const k = frameworks[cleanKey];
      meta.groupId = k.g;
      meta.artifactId = k.a;
      if (!meta.currentVersion) meta.currentVersion = k.defaultVer;
      meta.source = 'known_frameworks';
    }

    // 4. Lookup 1,080+ Catalog Map
    if (!meta.groupId && this.catalogMap.has(cleanKey)) {
      const cat = this.catalogMap.get(cleanKey);
      if (cat.pkg && cat.pkg.includes(':')) {
        const parts = cat.pkg.split(':');
        meta.groupId = parts[0].trim();
        meta.artifactId = parts[1].trim();
        if (!meta.currentVersion && cat.version) meta.currentVersion = cat.version;
        meta.source = 'catalog';
      }
    }

    return meta;
  }

  /**
   * Resolves the latest version of a library worldwide (Maven Central, Google Maven, Catalog)
   */
  async fetchLatestVersion(groupId, artifactId, cleanName) {
    let latest = null;

    // 1. Check live Maven Central / Google Maven repo metadata
    if (groupId && artifactId) {
      try {
        latest = await resolveMavenVersion(groupId, artifactId);
      } catch (e) {}
    }

    // 2. Query Maven Central Solr API by query keyword if still null
    if (!latest && cleanName) {
      try {
        const hits = await searchMavenCentral(cleanName);
        if (hits && hits.length > 0) {
          const matched = hits.find(h => 
            (groupId && h.groupId === groupId) || 
            (h.artifactId && h.artifactId.toLowerCase() === cleanName.toLowerCase())
          ) || hits[0];
          if (matched && matched.version) {
            latest = matched.version;
            if (!groupId) groupId = matched.groupId;
            if (!artifactId) artifactId = matched.artifactId;
          }
        }
      } catch (e) {}
    }

    // 3. Fallback to KNOWN_FRAMEWORKS / Catalog Map
    if (!latest) {
      const frameworks = this.frameworks || {};
      const candidates = [
        (cleanName || '').toLowerCase(),
        (artifactId || '').toLowerCase(),
        (groupId && artifactId ? `${groupId}:${artifactId}`.toLowerCase() : null)
      ].filter(Boolean);

      for (const k of candidates) {
        if (frameworks[k] && frameworks[k].defaultVer) {
          latest = frameworks[k].defaultVer;
          if (!groupId) groupId = frameworks[k].g;
          if (!artifactId) artifactId = frameworks[k].a;
          break;
        }
        if (this.catalogMap && this.catalogMap.has(k)) {
          const cat = this.catalogMap.get(k);
          if (cat && cat.version) {
            latest = cat.version;
            break;
          }
        }
      }
    }

    return { latestVersion: latest, groupId, artifactId };
  }

  /**
   * Checks all attached libraries in a given project for updates worldwide
   * @param {string} projectName - Target project name
   * @returns {Promise<object>} Status report with update candidates
   */
  async checkProjectUpdates(projectName) {
    if (!projectName) {
      throw new Error('Project name is required to check library updates.');
    }

    const cleanName = path.basename(projectName);
    const projDir = path.join(this.projectsDir, cleanName);
    if (!fs.existsSync(projDir)) {
      throw new Error(`Project directory not found: ${projDir}`);
    }

    const candidateDirs = [path.join(projDir, 'libs'), path.join(projDir, 'deps')];
    const libraryFiles = [];

    for (const d of candidateDirs) {
      if (fs.existsSync(d)) {
        try {
          const files = fs.readdirSync(d).filter(f => (f.endsWith('.jar') || f.endsWith('.aar')) && !f.startsWith('.'));
          for (const f of files) {
            if (!libraryFiles.some(lf => lf.fileName === f)) {
              libraryFiles.push({
                fileName: f,
                fullPath: path.join(d, f),
                folder: path.basename(d)
              });
            }
          }
        } catch (e) {}
      }
    }

    const auditResults = [];
    let updatesAvailableCount = 0;

    for (const item of libraryFiles) {
      const meta = this.inspectArtifactMetadata(item.fullPath);
      if (meta.isInternalRuntime) {
        continue; // Skip internal extension compiler runtime classes
      }

      let stat = null;
      try { stat = fs.statSync(item.fullPath); } catch (e) {}

      const { latestVersion, groupId, artifactId } = await this.fetchLatestVersion(
        meta.groupId,
        meta.artifactId,
        meta.cleanName
      );

      const currentVer = meta.currentVersion || '1.0.0';
      const hasUpdate = Boolean(latestVersion && LibraryUpdater.compareSemVer(currentVer, latestVersion) < 0);

      let updateType = 'none';
      if (hasUpdate) {
        updatesAvailableCount++;
        const cParts = String(currentVer).split('.');
        const lParts = String(latestVersion).split('.');
        if (cParts[0] !== lParts[0]) updateType = 'major';
        else if (cParts[1] !== lParts[1]) updateType = 'minor';
        else updateType = 'patch';
      }

      const coord = groupId && artifactId ? `${groupId}:${artifactId}` : meta.cleanName;
      const targetFileName = `${meta.cleanName}-${latestVersion || currentVer}.${meta.format.toLowerCase()}`;

      auditResults.push({
        fileName: item.fileName,
        filePath: item.fullPath,
        folder: item.folder,
        cleanName: meta.cleanName,
        currentVersion: currentVer,
        latestVersion: latestVersion || currentVer,
        hasUpdate,
        updateType,
        format: meta.format,
        size: stat ? stat.size : 0,
        groupId: groupId || meta.groupId,
        artifactId: artifactId || meta.artifactId,
        coordinates: coord,
        targetFileName,
        repoSource: meta.source,
        releaseNotesUrl: groupId && artifactId ? `https://central.sonatype.com/artifact/${groupId}/${artifactId}` : `https://aixhub.store`
      });
    }

    return {
      success: true,
      projectName: cleanName,
      totalLibraries: auditResults.length,
      updatesAvailable: updatesAvailableCount,
      timestamp: new Date().toISOString(),
      libraries: auditResults
    };
  }

  /**
   * Safely upgrades a single library in a project:
   * 1. Backups old library to libs/.backup/
   * 2. Downloads and validates new version
   * 3. Replaces in project libs/
   * 4. Updates goshi.yml if listed
   */
  async upgradeLibrary({ projectName, fileName, latestVersion, coordinates, format, onProgress = null }) {
    if (!projectName || !fileName) {
      throw new Error('Project name and fileName are required for library upgrade.');
    }

    const cleanProj = path.basename(projectName);
    const projDir = path.join(this.projectsDir, cleanProj);
    const libsDir = path.join(projDir, 'libs');
    const oldFilePath = path.join(libsDir, fileName);

    const report = (p) => {
      if (typeof onProgress === 'function') onProgress(p);
    };

    report({ step: 'backup', percent: 10, message: `🔒 Creating safe backup of ${fileName}...` });

    // 1. Create safe backup directory inside libs/.backup/
    const backupDir = path.join(libsDir, '.backup');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const backupDest = path.join(backupDir, `${path.basename(fileName, path.extname(fileName))}_backup_${Date.now()}${path.extname(fileName)}`);
    if (fs.existsSync(oldFilePath)) {
      fs.copyFileSync(oldFilePath, backupDest);
    }

    report({ step: 'download', percent: 30, message: `🌐 Downloading authentic release v${latestVersion} from Maven Central...` });

    const targetCoord = coordinates || fileName.replace(/\.(jar|aar)$/i, '');
    const cleanFormat = (format || path.extname(fileName).replace('.', '') || 'JAR').toUpperCase();

    // 2. Download new version using multi-repository engine
    const downloadedPath = await downloadMavenArtifact({
      pkg: targetCoord,
      version: latestVersion,
      format: cleanFormat,
      cacheDir: this.cacheDir,
      onProgress: (dl) => {
        const percent = dl.percent !== null ? (30 + Math.round(dl.percent * 0.55)) : 60;
        report({ step: 'downloading', percent, message: `📥 Downloading: ${dl.receivedBytes || 0} bytes...` });
      }
    });

    report({ step: 'installing', percent: 90, message: `📦 Integrating new library into project libs/...` });

    const newFileName = path.basename(downloadedPath);
    const newDest = path.join(libsDir, newFileName);

    fs.copyFileSync(downloadedPath, newDest);

    // Remove old file from libs/ now that it is 100% safely backed up in .backup/
    if (fs.existsSync(oldFilePath) && oldFilePath !== newDest) {
      try {
        fs.unlinkSync(oldFilePath);
      } catch (e) {}
    }

    // 3. Update goshi.yml, rush.yml, or fast.yml if library was explicitly declared
    for (const confName of ['goshi.yml', 'rush.yml', 'fast.yml']) {
      const confPath = path.join(projDir, confName);
      if (fs.existsSync(confPath)) {
        try {
          let confContent = fs.readFileSync(confPath, 'utf8');
          if (confContent.includes(fileName)) {
            confContent = confContent.replace(new RegExp(fileName, 'g'), newFileName);
            fs.writeFileSync(confPath, confContent, 'utf8');
          }
        } catch (e) {}
      }
    }

    report({ step: 'done', percent: 100, message: `✅ Successfully upgraded ${fileName} ➔ ${newFileName}!` });

    return {
      success: true,
      oldFileName: fileName,
      newFileName,
      newVersion: latestVersion,
      backupFile: path.basename(backupDest),
      backupPath: `libs/.backup/${path.basename(backupDest)}`,
      destPath: `libs/${newFileName}`
    };
  }

  /**
   * 1-Click Batch Upgrade for all outdated libraries in a project
   */
  async upgradeAllLibraries({ projectName, onProgress = null }) {
    const check = await this.checkProjectUpdates(projectName);
    const outdated = check.libraries.filter(l => l.hasUpdate);

    if (outdated.length === 0) {
      return { success: true, message: 'All libraries are already up to date!', upgraded: [] };
    }

    const upgraded = [];
    const errors = [];

    for (let i = 0; i < outdated.length; i++) {
      const lib = outdated[i];
      try {
        const res = await this.upgradeLibrary({
          projectName,
          fileName: lib.fileName,
          latestVersion: lib.latestVersion,
          coordinates: lib.coordinates,
          format: lib.format,
          onProgress: (p) => {
            if (typeof onProgress === 'function') {
              onProgress({
                index: i + 1,
                total: outdated.length,
                currentLib: lib.fileName,
                ...p
              });
            }
          }
        });
        upgraded.push(res);
      } catch (err) {
        errors.push({ fileName: lib.fileName, error: err.message });
      }
    }

    return {
      success: errors.length === 0,
      totalUpgraded: upgraded.length,
      upgraded,
      errors
    };
  }
}

module.exports = LibraryUpdater;
