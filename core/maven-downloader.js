/**
 * AIX Studio Pro 2027 - Advanced Maven Auto-Downloader
 * Automatically searches, resolves coordinates, and fetches .jar & .aar artifacts
 * from Google Maven, Maven Central, and JitPack with real-time download progress tracking.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const MAVEN_REPOS = [
  'https://dl.google.com/dl/android/maven2/',
  'https://repo1.maven.org/maven2/',
  'https://maven.google.com/',
  'https://jitpack.io/',
  'https://repo.maven.apache.org/maven2/',
  'https://plugins.gradle.org/m2/',
  'https://jcenter.bintray.com/'
];

/**
 * Curated dictionary of top Android & Java frameworks mapped to official Maven coordinates
 */
const KNOWN_FRAMEWORKS = {
  // Google Play Billing Client (Authentic Google Maven)
  'billing': { g: 'com.android.billingclient', a: 'billing', defaultVer: '9.1.0', format: 'AAR' },
  'billing-ktx': { g: 'com.android.billingclient', a: 'billing-ktx', defaultVer: '9.1.0', format: 'AAR' },
  'billing-client': { g: 'com.android.billingclient', a: 'billing', defaultVer: '9.1.0', format: 'AAR' },
  'play-billing': { g: 'com.android.billingclient', a: 'billing', defaultVer: '9.1.0', format: 'AAR' },
  'google-billing': { g: 'com.android.billingclient', a: 'billing', defaultVer: '9.1.0', format: 'AAR' },
  'playbilling': { g: 'com.android.billingclient', a: 'billing', defaultVer: '9.1.0', format: 'AAR' },

  // ExoPlayer & Media3
  'extension-rtmp': { g: 'com.google.android.exoplayer', a: 'extension-rtmp', defaultVer: '2.19.1', format: 'JAR' },
  'exoplayer': { g: 'com.google.android.exoplayer', a: 'exoplayer', defaultVer: '2.19.1', format: 'AAR' },
  'exoplayer-core': { g: 'com.google.android.exoplayer', a: 'exoplayer-core', defaultVer: '2.19.1', format: 'AAR' },
  'exoplayer-dash': { g: 'com.google.android.exoplayer', a: 'exoplayer-dash', defaultVer: '2.19.1', format: 'JAR' },
  'exoplayer-hls': { g: 'com.google.android.exoplayer', a: 'exoplayer-hls', defaultVer: '2.19.1', format: 'AAR' },
  'exoplayer-ui': { g: 'com.google.android.exoplayer', a: 'exoplayer-ui', defaultVer: '2.19.1', format: 'AAR' },
  'exoplayer-smoothstreaming': { g: 'com.google.android.exoplayer', a: 'exoplayer-smoothstreaming', defaultVer: '2.19.1', format: 'AAR' },
  'extension-ima': { g: 'com.google.android.exoplayer', a: 'extension-ima', defaultVer: '2.19.1', format: 'AAR' },
  'extension-cronet': { g: 'com.google.android.exoplayer', a: 'extension-cronet', defaultVer: '2.19.1', format: 'AAR' },
  'extension-mediasession': { g: 'com.google.android.exoplayer', a: 'extension-mediasession', defaultVer: '2.19.1', format: 'AAR' },
  'extension-leanback': { g: 'com.google.android.exoplayer', a: 'extension-leanback', defaultVer: '2.19.1', format: 'AAR' },
  'media3-exoplayer': { g: 'androidx.media3', a: 'media3-exoplayer', defaultVer: '1.4.1', format: 'AAR' },
  'media3-ui': { g: 'androidx.media3', a: 'media3-ui', defaultVer: '1.4.1', format: 'AAR' },
  'media3-datasource-rtmp': { g: 'androidx.media3', a: 'media3-datasource-rtmp', defaultVer: '1.4.1', format: 'AAR' },
  'media3-datasource-cronet': { g: 'androidx.media3', a: 'media3-datasource-cronet', defaultVer: '1.4.1', format: 'AAR' },
  'media3-session': { g: 'androidx.media3', a: 'media3-session', defaultVer: '1.4.1', format: 'AAR' },
  
  // Google Play Services & Firebase
  'play-services-ads': { g: 'com.google.android.gms', a: 'play-services-ads', defaultVer: '23.5.0', format: 'AAR' },
  'play-services-ads-lite': { g: 'com.google.android.gms', a: 'play-services-ads-lite', defaultVer: '23.5.0', format: 'AAR' },
  'play-services-ads-base': { g: 'com.google.android.gms', a: 'play-services-ads-base', defaultVer: '23.5.0', format: 'AAR' },
  'play-services-ads-identifier': { g: 'com.google.android.gms', a: 'play-services-ads-identifier', defaultVer: '18.1.0', format: 'AAR' },
  'play-services-basement': { g: 'com.google.android.gms', a: 'play-services-basement', defaultVer: '18.5.0', format: 'AAR' },
  'play-services-base': { g: 'com.google.android.gms', a: 'play-services-base', defaultVer: '18.5.0', format: 'AAR' },
  'play-services-tasks': { g: 'com.google.android.gms', a: 'play-services-tasks', defaultVer: '18.2.0', format: 'AAR' },
  'play-services-location': { g: 'com.google.android.gms', a: 'play-services-location', defaultVer: '21.3.0', format: 'AAR' },
  'play-services-maps': { g: 'com.google.android.gms', a: 'play-services-maps', defaultVer: '19.0.0', format: 'AAR' },
  'play-services-auth': { g: 'com.google.android.gms', a: 'play-services-auth', defaultVer: '21.2.0', format: 'AAR' },
  'play-services-appset': { g: 'com.google.android.gms', a: 'play-services-appset', defaultVer: '16.1.0', format: 'AAR' },
  'firebase-messaging': { g: 'com.google.firebase', a: 'firebase-messaging', defaultVer: '24.1.0', format: 'AAR' },
  'firebase-analytics': { g: 'com.google.firebase', a: 'firebase-analytics', defaultVer: '22.1.2', format: 'AAR' },
  'firebase-auth': { g: 'com.google.firebase', a: 'firebase-auth', defaultVer: '23.1.0', format: 'AAR' },
  'firebase-firestore': { g: 'com.google.firebase', a: 'firebase-firestore', defaultVer: '25.1.1', format: 'AAR' },
  'firebase-database': { g: 'com.google.firebase', a: 'firebase-database', defaultVer: '21.0.0', format: 'AAR' },
  'firebase-storage': { g: 'com.google.firebase', a: 'firebase-storage', defaultVer: '21.0.1', format: 'AAR' },
  'firebase-config': { g: 'com.google.firebase', a: 'firebase-config', defaultVer: '22.0.1', format: 'AAR' },

  // AndroidX Core & UI
  'recyclerview': { g: 'androidx.recyclerview', a: 'recyclerview', defaultVer: '1.3.2', format: 'AAR' },
  'cardview': { g: 'androidx.cardview', a: 'cardview', defaultVer: '1.0.0', format: 'AAR' },
  'appcompat': { g: 'androidx.appcompat', a: 'appcompat', defaultVer: '1.7.0', format: 'AAR' },
  'core': { g: 'androidx.core', a: 'core', defaultVer: '1.15.0', format: 'AAR' },
  'core-ktx': { g: 'androidx.core', a: 'core-ktx', defaultVer: '1.15.0', format: 'AAR' },
  'constraintlayout': { g: 'androidx.constraintlayout', a: 'constraintlayout', defaultVer: '2.2.0', format: 'AAR' },
  'swiperefreshlayout': { g: 'androidx.swiperefreshlayout', a: 'swiperefreshlayout', defaultVer: '1.1.0', format: 'AAR' },
  'viewpager': { g: 'androidx.viewpager', a: 'viewpager', defaultVer: '1.0.0', format: 'AAR' },
  'viewpager2': { g: 'androidx.viewpager2', a: 'viewpager2', defaultVer: '1.1.0', format: 'AAR' },
  'material': { g: 'com.google.android.material', a: 'material', defaultVer: '1.12.0', format: 'AAR' },
  'coordinatorlayout': { g: 'androidx.coordinatorlayout', a: 'coordinatorlayout', defaultVer: '1.2.0', format: 'AAR' },
  'drawerlayout': { g: 'androidx.drawerlayout', a: 'drawerlayout', defaultVer: '1.2.0', format: 'AAR' },
  'customview': { g: 'androidx.customview', a: 'customview', defaultVer: '1.1.0', format: 'AAR' },
  'annotation': { g: 'androidx.annotation', a: 'annotation', defaultVer: '1.9.1', format: 'JAR' },
  'webkit': { g: 'androidx.webkit', a: 'webkit', defaultVer: '1.12.1', format: 'AAR' },
  'user-messaging-platform': { g: 'com.google.android.ump', a: 'user-messaging-platform', defaultVer: '3.1.0', format: 'AAR' },
  'work-runtime': { g: 'androidx.work', a: 'work-runtime', defaultVer: '2.10.0', format: 'AAR' },
  'room-runtime': { g: 'androidx.room', a: 'room-runtime', defaultVer: '2.6.1', format: 'AAR' },
  'lifecycle-runtime': { g: 'androidx.lifecycle', a: 'lifecycle-runtime', defaultVer: '2.8.7', format: 'AAR' },
  'lifecycle-common': { g: 'androidx.lifecycle', a: 'lifecycle-common', defaultVer: '2.8.7', format: 'JAR' },
  'activity': { g: 'androidx.activity', a: 'activity', defaultVer: '1.9.3', format: 'AAR' },
  'fragment': { g: 'androidx.fragment', a: 'fragment', defaultVer: '1.8.5', format: 'AAR' },

  // Top Third Party Android Libraries
  'glide': { g: 'com.github.bumptech.glide', a: 'glide', defaultVer: '4.16.0', format: 'AAR' },
  'picasso': { g: 'com.squareup.picasso', a: 'picasso', defaultVer: '2.8', format: 'AAR' },
  'lottie': { g: 'com.airbnb.android', a: 'lottie', defaultVer: '6.6.0', format: 'AAR' },
  'retrofit': { g: 'com.squareup.retrofit2', a: 'retrofit', defaultVer: '2.11.0', format: 'JAR' },
  'converter-gson': { g: 'com.squareup.retrofit2', a: 'converter-gson', defaultVer: '2.11.0', format: 'JAR' },
  'converter-scalars': { g: 'com.squareup.retrofit2', a: 'converter-scalars', defaultVer: '2.11.0', format: 'JAR' },
  'adapter-rxjava2': { g: 'com.squareup.retrofit2', a: 'adapter-rxjava2', defaultVer: '2.11.0', format: 'JAR' },
  'okhttp': { g: 'com.squareup.okhttp3', a: 'okhttp', defaultVer: '4.12.0', format: 'JAR' },
  'logging-interceptor': { g: 'com.squareup.okhttp3', a: 'logging-interceptor', defaultVer: '4.12.0', format: 'JAR' },
  'okio': { g: 'com.squareup.okio', a: 'okio', defaultVer: '3.9.1', format: 'JAR' },
  'gson': { g: 'com.google.code.gson', a: 'gson', defaultVer: '2.11.0', format: 'JAR' },
  'fastjson': { g: 'com.alibaba', a: 'fastjson', defaultVer: '1.2.83', format: 'JAR' },
  'shimmer': { g: 'com.facebook.shimmer', a: 'shimmer', defaultVer: '0.5.0', format: 'AAR' },
  'circleimageview': { g: 'de.hdodenhof', a: 'circleimageview', defaultVer: '3.1.0', format: 'AAR' },
  'eventbus': { g: 'org.greenrobot', a: 'eventbus', defaultVer: '3.3.1', format: 'JAR' },
  'zxing': { g: 'com.journeyapps', a: 'zxing-android-embedded', defaultVer: '4.3.0', format: 'AAR' },
  'zxing-core': { g: 'com.google.zxing', a: 'core', defaultVer: '3.5.3', format: 'JAR' },
  'flexbox': { g: 'com.google.android.flexbox', a: 'flexbox', defaultVer: '3.0.0', format: 'AAR' },
  'mpandroidchart': { g: 'com.github.PhilJay', a: 'MPAndroidChart', defaultVer: 'v3.1.0', format: 'AAR' },
  'ucrop': { g: 'com.yalantis', a: 'ucrop', defaultVer: '2.2.9', format: 'AAR' },
  'photoview': { g: 'com.github.chrisbanes', a: 'PhotoView', defaultVer: '2.3.0', format: 'AAR' }
};

module.exports.KNOWN_FRAMEWORKS = KNOWN_FRAMEWORKS;

/**
 * Downloads a file following HTTP 301/302/307/308 redirects with real-time chunk progress
 */
function downloadFile(url, destPath, onProgress = null) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const client = parsed.protocol === 'https:' ? https : http;

    const req = client.get(url, { headers: { 'User-Agent': 'AIX-Studio-Pro/2027' } }, res => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        let redirectUrl = res.headers.location;
        if (!redirectUrl.startsWith('http')) {
          redirectUrl = new URL(redirectUrl, url).href;
        }
        return downloadFile(redirectUrl, destPath, onProgress).then(resolve).catch(reject);
      }

      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} from ${url}`));
      }

      const totalBytes = parseInt(res.headers['content-length'], 10) || 0;
      let receivedBytes = 0;

      const fileStream = fs.createWriteStream(destPath);

      res.on('data', chunk => {
        receivedBytes += chunk.length;
        if (typeof onProgress === 'function') {
          const percent = totalBytes > 0 ? Math.min(100, Math.round((receivedBytes / totalBytes) * 100)) : null;
          onProgress({ percent, receivedBytes, totalBytes, url });
        }
      });

      res.pipe(fileStream);

      fileStream.on('finish', () => {
        fileStream.close(() => {
          if (typeof onProgress === 'function') {
            onProgress({ percent: 100, receivedBytes, totalBytes: totalBytes || receivedBytes, url });
          }
          resolve(destPath);
        });
      });

      fileStream.on('error', err => {
        try { fs.unlinkSync(destPath); } catch (e) {}
        reject(err);
      });
    });

    req.on('error', err => {
      reject(err);
    });

    req.setTimeout(45000, () => {
      req.destroy();
      reject(new Error(`Timeout downloading from ${url}`));
    });
  });
}

/**
 * Searches Maven Central REST API & Known Frameworks for query keyword or partial artifact name
 */
function searchMavenCentral(query) {
  return new Promise((resolve) => {
    if (!query || typeof query !== 'string') return resolve([]);
    let rawQ = query.trim();

    // Strip .jar / .aar extension
    let cleanQ = rawQ.replace(/\.(jar|aar)$/i, '');
    let parsedVer = null;
    const vMatch = cleanQ.match(/^(.+?)[-_]([0-9]+(?:\.[0-9]+)*(?:[_\.\-][a-zA-Z0-9\.\-]+)?)$/);
    if (vMatch) {
      cleanQ = vMatch[1];
      parsedVer = vMatch[2];
    }
    const cleanKey = cleanQ.toLowerCase();

    const results = [];
    const seen = new Set();

    // 1. Check Known Frameworks
    if (KNOWN_FRAMEWORKS[cleanKey]) {
      const k = KNOWN_FRAMEWORKS[cleanKey];
      results.push({
        id: `known-${k.a}`,
        name: k.a,
        pkg: `${k.g}:${k.a}`,
        groupId: k.g,
        artifactId: k.a,
        version: parsedVer || k.defaultVer,
        format: k.format,
        desc: `Verified Android Library (${k.g}:${k.a})`,
        source: 'verified-framework'
      });
      seen.add(`${k.g}:${k.a}`);
    }

    // Also check partial keys in Known Frameworks
    for (const [kName, kData] of Object.entries(KNOWN_FRAMEWORKS)) {
      if (seen.has(`${kData.g}:${kData.a}`)) continue;
      if (kName.includes(cleanKey) || cleanKey.includes(kName)) {
        results.push({
          id: `known-${kData.a}`,
          name: kData.a,
          pkg: `${kData.g}:${kData.a}`,
          groupId: kData.g,
          artifactId: kData.a,
          version: parsedVer || kData.defaultVer,
          format: kData.format,
          desc: `Verified Android Library (${kData.g}:${kData.a})`,
          source: 'verified-framework'
        });
        seen.add(`${kData.g}:${kData.a}`);
      }
    }

    // 2. Query Maven Central Solr API
    const solrTerm = cleanQ.replace(/[^\w\.\-\:\*]/g, '');
    if (!solrTerm) return resolve(results);

    const url = `https://search.maven.org/solrsearch/select?q=${encodeURIComponent(solrTerm)}&rows=10&wt=json`;
    const req = https.get(url, { headers: { 'User-Agent': 'AIX-Studio-Pro/2027' } }, res => {
      if (res.statusCode !== 200) {
        res.resume();
        return resolve(results);
      }
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try {
          const json = JSON.parse(raw);
          const docs = (json.response && Array.isArray(json.response.docs)) ? json.response.docs : [];
          for (const d of docs) {
            const coord = `${d.g}:${d.a}`;
            if (!seen.has(coord)) {
              results.push({
                id: d.id,
                name: d.a,
                pkg: coord,
                groupId: d.g,
                artifactId: d.a,
                version: parsedVer || d.latestVersion || '1.0.0',
                format: (d.p || 'jar').toUpperCase(),
                desc: `Maven Central Artifact (${coord})`,
                source: 'maven-central'
              });
              seen.add(coord);
            }
          }
          resolve(results);
        } catch (e) {
          resolve(results);
        }
      });
    });
    req.on('error', () => resolve(results));
    req.setTimeout(8000, () => {
      req.destroy();
      resolve(results);
    });
  });
}

function compareSemVer(v1, v2) {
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

function fetchMavenXml(url, depth = 0) {
  return new Promise((resolve) => {
    if (depth > 5) return resolve(null);
    let parsed;
    try {
      parsed = new URL(url);
    } catch (e) {
      return resolve(null);
    }
    const client = parsed.protocol === 'https:' ? https : http;
    const req = client.get(url, { headers: { 'User-Agent': 'AIX-Studio-Pro/2027' } }, res => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        let redirectUrl = res.headers.location;
        if (!redirectUrl.startsWith('http')) {
          redirectUrl = new URL(redirectUrl, url).href;
        }
        res.resume();
        return fetchMavenXml(redirectUrl, depth + 1).then(resolve);
      }
      if (res.statusCode !== 200) {
        res.resume();
        return resolve(null);
      }
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => resolve(raw));
    });
    req.on('error', () => resolve(null));
    req.setTimeout(8000, () => {
      req.destroy();
      resolve(null);
    });
  });
}

/**
 * Fetches latest version from maven-metadata.xml if version is omitted or 'latest'
 */
async function resolveMavenVersion(groupId, artifactId) {
  if (!groupId || !artifactId) return null;
  const groupPath = groupId.replace(/\./g, '/');

  const isGoogleOrAndroid = groupId.startsWith('com.android') || groupId.startsWith('androidx') || groupId.startsWith('com.google');
  const repoBases = isGoogleOrAndroid
    ? [
        'https://dl.google.com/dl/android/maven2/',
        'https://repo1.maven.org/maven2/',
        'https://maven.google.com/',
        'https://jitpack.io/'
      ]
    : [
        'https://repo1.maven.org/maven2/',
        'https://dl.google.com/dl/android/maven2/',
        'https://jitpack.io/',
        'https://maven.google.com/'
      ];

  for (const base of repoBases) {
    const url = `${base.replace(/\/+$/, '')}/${groupPath}/${artifactId}/maven-metadata.xml`;
    const xml = await fetchMavenXml(url);
    if (!xml) continue;

    const releaseM = xml.match(/<release>([^<]+)<\/release>/);
    const latestM = xml.match(/<latest>([^<]+)<\/latest>/);
    const versions = Array.from(xml.matchAll(/<version>([^<]+)<\/version>/g))
      .map(m => m[1].trim())
      .filter(Boolean);

    if (versions.length > 0) {
      const sorted = [...versions].sort((a, b) => compareSemVer(b, a));
      const stable = sorted.find(v => !/[-_.](alpha|beta|rc|preview|dev|snapshot)/i.test(v));
      if (stable) return stable;
      if (releaseM && releaseM[1]) return releaseM[1].trim();
      if (latestM && latestM[1]) return latestM[1].trim();
      return sorted[0];
    }

    if (releaseM && releaseM[1]) return releaseM[1].trim();
    if (latestM && latestM[1]) return latestM[1].trim();
  }

  return null;
}

/**
 * Downloads a Maven artifact by coordinates with real-time progress callbacks
 */
async function downloadMavenArtifact({ pkg, version, format = 'JAR', cacheDir, onProgress = null }) {
  if (!pkg) {
    throw new Error('Maven coordinates (pkg) are required.');
  }

  let groupId = '';
  let artifactId = '';
  let cleanPkg = (pkg || '').trim();
  let cleanVer = (version || '').trim();
  let cleanFormat = (format || 'JAR').toUpperCase();

  if (cleanPkg.includes(':')) {
    const parts = cleanPkg.split(':');
    groupId = parts[0].trim();
    artifactId = parts[1].trim();
    if (parts[2] && (!cleanVer || cleanVer === 'latest')) {
      cleanVer = parts[2].trim();
    }
  } else {
    // Strip file extension (.jar / .aar)
    if (/\.jar$/i.test(cleanPkg)) {
      cleanFormat = 'JAR';
      cleanPkg = cleanPkg.replace(/\.jar$/i, '');
    } else if (/\.aar$/i.test(cleanPkg)) {
      cleanFormat = 'AAR';
      cleanPkg = cleanPkg.replace(/\.aar$/i, '');
    }

    // Extract version if embedded in filename (e.g. extension-rtmp-2.19.1)
    const vMatch = cleanPkg.match(/^(.+?)[-_]([0-9]+(?:\.[0-9]+)*(?:[_\.\-][a-zA-Z0-9\.\-]+)?)$/);
    if (vMatch) {
      cleanPkg = vMatch[1];
      if (!cleanVer || cleanVer === 'latest') {
        cleanVer = vMatch[2];
      }
    }

    const cleanKey = cleanPkg.toLowerCase();

    // 1. Check Known Frameworks
    if (KNOWN_FRAMEWORKS[cleanKey]) {
      groupId = KNOWN_FRAMEWORKS[cleanKey].g;
      artifactId = KNOWN_FRAMEWORKS[cleanKey].a;
      if (!cleanVer || cleanVer === 'latest') cleanVer = KNOWN_FRAMEWORKS[cleanKey].defaultVer;
      if (!format) cleanFormat = KNOWN_FRAMEWORKS[cleanKey].format;
    } else {
      // 2. Search Online & Known Aliases
      const hits = await searchMavenCentral(cleanPkg);
      if (hits.length > 0) {
        groupId = hits[0].groupId;
        artifactId = hits[0].artifactId;
        if (!cleanVer || cleanVer === 'latest') {
          cleanVer = hits[0].version;
        }
        if (!format) cleanFormat = hits[0].format;
      } else {
        // 3. Fallback candidate groups
        const candidateGroups = [
          'com.google.android.exoplayer',
          'androidx.media3',
          `androidx.${cleanKey}`,
          'com.google.android.gms',
          'com.google.firebase',
          `com.squareup.${cleanKey}`,
          'com.squareup.retrofit2',
          'com.squareup.okhttp3',
          'com.alibaba',
          'com.google.code.gson',
          'com.github.bumptech.glide',
          'com.airbnb.android'
        ];

        let foundGroup = null;
        for (const cg of candidateGroups) {
          const testVer = await resolveMavenVersion(cg, cleanPkg);
          if (testVer) {
            foundGroup = cg;
            if (!cleanVer || cleanVer === 'latest') cleanVer = testVer;
            break;
          }
        }

        if (foundGroup) {
          groupId = foundGroup;
          artifactId = cleanPkg;
        } else {
          throw new Error(`Could not resolve Maven coordinates for library "${pkg}". Please specify coordinates (e.g. "groupId:artifactId:version").`);
        }
      }
    }
  }

  // Resolve version if missing or 'latest'
  if (!cleanVer || cleanVer === 'latest') {
    const resolvedVer = await resolveMavenVersion(groupId, artifactId);
    cleanVer = resolvedVer || '1.0.0';
  }

  const groupPath = groupId.replace(/\./g, '/');
  const preferredExt = (format || 'jar').toLowerCase().replace(/^\./, '');
  const alternateExt = preferredExt === 'aar' ? 'jar' : 'aar';
  const extensionsToTry = [preferredExt, alternateExt];

  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  // 1. Check if already cached
  const exactName = `${artifactId}-${cleanVer}.${preferredExt}`;
  const exactPath = path.join(cacheDir, exactName);
  if (fs.existsSync(exactPath) && fs.statSync(exactPath).size > 1000) {
    if (typeof onProgress === 'function') {
      onProgress({ percent: 100, receivedBytes: fs.statSync(exactPath).size, totalBytes: fs.statSync(exactPath).size, cached: true });
    }
    return exactPath;
  }

  // If JAR requested and AAR is cached, extract classes.jar
  if (preferredExt === 'jar') {
    const aarCached = path.join(cacheDir, `${artifactId}-${cleanVer}.aar`);
    if (fs.existsSync(aarCached) && fs.statSync(aarCached).size > 1000) {
      try {
        const AdmZip = require('adm-zip');
        const zip = new AdmZip(aarCached);
        const classesEntry = zip.getEntry('classes.jar');
        if (classesEntry) {
          fs.writeFileSync(exactPath, zip.readFile(classesEntry));
          if (typeof onProgress === 'function') {
            onProgress({ percent: 100, receivedBytes: fs.statSync(exactPath).size, totalBytes: fs.statSync(exactPath).size, cached: true });
          }
          return exactPath;
        }
      } catch (e) {}
    }
  }

  let lastError = null;

  // 2. Try Maven Repositories in order
  for (const repoBase of MAVEN_REPOS) {
    for (const ext of extensionsToTry) {
      const fileName = `${artifactId}-${cleanVer}.${ext}`;
      const url = `${repoBase.replace(/\/+$/, '')}/${groupPath}/${artifactId}/${cleanVer}/${fileName}`;
      const tempDest = path.join(cacheDir, `temp_${Date.now()}_${fileName}`);
      const finalDest = path.join(cacheDir, fileName);

      try {
        await downloadFile(url, tempDest, onProgress);
        const stat = fs.statSync(tempDest);
        if (stat.size < 500) {
          // Reject small HTML error responses
          try { fs.unlinkSync(tempDest); } catch (e) {}
          continue;
        }
        fs.renameSync(tempDest, finalDest);

        // If caller preferred JAR, but only AAR was published and downloaded:
        // Extract classes.jar from inside the AAR as artifactId-cleanVer.jar
        if (preferredExt === 'jar' && ext === 'aar') {
          try {
            const AdmZip = require('adm-zip');
            const aarZip = new AdmZip(finalDest);
            const classesEntry = aarZip.getEntry('classes.jar');
            if (classesEntry) {
              const jarDest = path.join(cacheDir, `${artifactId}-${cleanVer}.jar`);
              fs.writeFileSync(jarDest, aarZip.readFile(classesEntry));
              return jarDest;
            }
          } catch (zipErr) {
            console.warn('Could not extract classes.jar from AAR:', zipErr.message);
          }
        }

        return finalDest;
      } catch (err) {
        lastError = err;
        try { if (fs.existsSync(tempDest)) fs.unlinkSync(tempDest); } catch (e) {}
      }
    }
  }

  throw new Error(`Could not find ${groupId}:${artifactId}:${cleanVer} on Google Maven, Maven Central, or JitPack. (${lastError ? lastError.message : 'Not found'})`);
}

module.exports = {
  KNOWN_FRAMEWORKS,
  downloadMavenArtifact,
  downloadFile,
  searchMavenCentral,
  resolveMavenVersion
};
