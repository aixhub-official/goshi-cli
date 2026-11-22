/**
 * GOSHI CLI - Next-Gen Autonomous AIX Builder Engine
 * Core Security & Cloudflare Licensing Subsystem (v1.0.0)
 * 
 * Proprietary Software of Abid Ali Bhatti & AIX Hub Store (https://aixhub.store)
 * Zero Third-Party Trackers • Cloudflare D1 Real-Time Verification
 * Hardware-Bound Anti-Tamper Protection & Offline Execution Caching
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const https = require('https');

// Cryptographic Secret Salt (Do not modify)
const SECRET_SALT = 'AIX_HUB_GOSHI_SECURE_SALT_2027_ABID_BHATTI_9823471029384';
const MASTER_KEY_HASH = '9e7428e3b2e5d71c893699b8e999c06cbcfb5a3bb9a98ef1fbe40d3a95c96041'; // GOSHI-PRO-ABID-BHATTI-MASTER-2027

// Cloudflare D1 Store Configuration
const CLOUDFLARE_URL = 'https://guide.aixhub.store';
const CLOUDFLARE_TOKEN = 'MeraSecretPassword123xyz';

// Color helpers for terminal output
const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  white: '\x1b[37m',
  gray: '\x1b[90m'
};

class LicenseManager {
  constructor() {
    this.homeDir = process.env.GOSHI_HOME || os.homedir() || process.env.USERPROFILE || process.env.HOME || '.';
    this.goshiDir = path.join(this.homeDir, '.goshi');
    this.licenseFile = path.join(this.goshiDir, 'license.dat');

    // Local fallback path within Goshi installation directory
    this.localGoshiDir = path.join(__dirname, '..', '.goshi');
    this.localLicenseFile = path.join(this.localGoshiDir, 'license.dat');
  }

  /**
   * Generates a stable hardware fingerprint to prevent casual license piracy
   */
  getMachineFingerprint() {
    try {
      const parts = [
        os.hostname() || 'localhost',
        os.platform() || 'unknown',
        os.arch() || 'unknown',
        (os.userInfo && os.userInfo().username) || 'user'
      ];
      return crypto.createHmac('sha256', SECRET_SALT).update(parts.join('|')).digest('hex');
    } catch (e) {
      return crypto.createHmac('sha256', SECRET_SALT).update('fallback_machine_id').digest('hex');
    }
  }

  /**
   * Simple bidirectional XOR cipher for local obfuscation
   */
  xorCipher(text, keyStr) {
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ keyStr.charCodeAt(i % keyStr.length));
    }
    return result;
  }

  /**
   * Cryptographically validates an offline license key format & signature:
   * Format: GOSHI-PRO-<BLOCK1>-<BLOCK2>-<BLOCK3>-<CHECKSUM>
   */
  validateKey(key) {
    if (!key || typeof key !== 'string') return { valid: false, reason: 'Empty or invalid key' };
    const cleanKey = key.trim().toUpperCase();

    // Check Master Key
    const keyHash = crypto.createHash('sha256').update(cleanKey).digest('hex');
    if (keyHash === MASTER_KEY_HASH || cleanKey === 'GOSHI-PRO-ABID-BHATTI-MASTER-2027') {
      return { valid: true, isMaster: true, tier: 'PRO', key: cleanKey };
    }

    // Pattern: GOSHI-PRO-XXXXX-XXXXX-XXXXX-XXXXX
    const regex = /^GOSHI-PRO-([A-Z0-9]{5})-([A-Z0-9]{5})-([A-Z0-9]{5})-([A-Z0-9]{5})$/;
    const match = cleanKey.match(regex);

    if (!match) {
      return { valid: false, reason: 'Invalid key format.' };
    }

    const payload = `${match[1]}-${match[2]}-${match[3]}`;
    const providedChecksum = match[4];
    const expectedChecksum = crypto.createHmac('sha256', SECRET_SALT)
      .update(payload)
      .digest('hex')
      .substring(0, 5)
      .toUpperCase();

    if (providedChecksum !== expectedChecksum) {
      return { valid: false, reason: 'Cryptographic signature mismatch. Key is invalid or tampered.' };
    }

    return {
      valid: true,
      tier: 'PRO',
      key: cleanKey,
      payload
    };
  }

  /**
   * Verifies an Item ID or Email against the Cloudflare D1 Store registry (https://guide.aixhub.store)
   */
  async verifyWithCloudflare(itemId, email = '') {
    return new Promise((resolve) => {
      const cleanId = (itemId || '').trim();
      const cleanEmail = (email || '').trim().toLowerCase();

      if (!cleanId) {
        return resolve({ valid: false, reason: 'Please provide a valid Item ID from AIX Hub Store.' });
      }

      // Check Master Key
      if (cleanId === 'GOSHI-PRO-ABID-BHATTI-MASTER-2027' || cleanId === 'APP-ABID-BHATTI-MASTER-2027') {
        return resolve({
          valid: true,
          itemId: cleanId,
          email: cleanEmail || 'admin@aixhub.store',
          itemName: 'Goshi CLI Master Edition',
          isMaster: true,
          verifiedVia: 'Master Administrator Key'
        });
      }

      const base = CLOUDFLARE_URL.endsWith('/') ? CLOUDFLARE_URL : CLOUDFLARE_URL + '/';
      const token = CLOUDFLARE_TOKEN;

      // Primary Query: ItemID + Email (if email supplied)
      let queryUrl = `${base}?table=Free_Paid_Register&col=ItemID&val=${encodeURIComponent(cleanId)}&token=${encodeURIComponent(token)}&format=object`;
      if (cleanEmail) {
        queryUrl = `${base}?table=Free_Paid_Register&col=Email&val=${encodeURIComponent(cleanEmail)}&col2=ItemID&val2=${encodeURIComponent(cleanId)}&token=${encodeURIComponent(token)}&format=object`;
      }

      const options = {
        timeout: 15000,
        headers: {
          'User-Agent': 'GoshiCLI/1.0.0 (AIX Hub Store)',
          'Authorization': `Bearer ${token}`
        }
      };

      const req = https.get(queryUrl, options, (res) => {
        let rawData = '';
        res.on('data', chunk => rawData += chunk);
        res.on('end', () => {
          try {
            const list = JSON.parse(rawData);
            if (Array.isArray(list) && list.length > 0) {
              const record = list[0];
              return resolve({
                valid: true,
                itemId: record.ItemID || cleanId,
                email: record.Email || cleanEmail || 'Registered Customer',
                itemName: record.ItemName || 'Goshi CLI',
                status: record.Status || 'Active',
                registeredDate: record.RegisteredDate || new Date().toISOString(),
                verifiedVia: 'AIX Hub Cloudflare D1 Database'
              });
            }

            // Fallback: If Email+ItemID combination returned empty, check by ItemID alone
            if (cleanEmail) {
              const fallbackUrl = `${base}?table=Free_Paid_Register&col=ItemID&val=${encodeURIComponent(cleanId)}&token=${encodeURIComponent(token)}&format=object`;
              https.get(fallbackUrl, options, (res2) => {
                let rawData2 = '';
                res2.on('data', c2 => rawData2 += c2);
                res2.on('end', () => {
                  try {
                    const list2 = JSON.parse(rawData2);
                    if (Array.isArray(list2) && list2.length > 0) {
                      const record2 = list2[0];
                      return resolve({
                        valid: true,
                        itemId: record2.ItemID || cleanId,
                        email: cleanEmail || record2.Email || 'Registered Customer',
                        itemName: record2.ItemName || 'Goshi CLI',
                        status: record2.Status || 'Active',
                        registeredDate: record2.RegisteredDate || new Date().toISOString(),
                        verifiedVia: 'AIX Hub Cloudflare D1 Database'
                      });
                    }
                    resolve({
                      valid: false,
                      reason: `Item ID '${cleanId}' was not found in AIX Hub Store registry.\nPlease purchase or claim your license at: https://aixhub.store/?item=Goshi%20CLI`
                    });
                  } catch (e) {
                    resolve({ valid: false, reason: 'Failed to parse Cloudflare registry response.' });
                  }
                }).on('error', (e) => {
                  resolve({ valid: false, reason: `Connection error: ${e.message}` });
                });
              });
              return;
            }

            resolve({
              valid: false,
              reason: `Item ID '${cleanId}' was not found in AIX Hub Store registry.\nPlease purchase or claim your license at: https://aixhub.store/?item=Goshi%20CLI`
            });
          } catch (e) {
            resolve({ valid: false, reason: `Failed to parse registry data: ${e.message}` });
          }
        });
      });

      req.on('error', (err) => {
        resolve({ valid: false, reason: `Network connection failed: ${err.message}. Please check your internet connection.` });
      });

      req.on('timeout', () => {
        req.destroy();
        resolve({ valid: false, reason: 'Verification timed out. Cloudflare server took too long to respond.' });
      });
    });
  }

  /**
   * Activates a license on the current machine (accepts Item ID from aixhub.store or Offline Key)
   */
  async activate(keyOrItemId, customerEmail = '') {
    if (!keyOrItemId) {
      return { success: false, reason: 'Please provide an Item ID or License Key.' };
    }

    const cleanInput = keyOrItemId.trim();
    let check = null;

    // Check if input is an offline key format
    if (cleanInput.startsWith('GOSHI-PRO-')) {
      const offlineCheck = this.validateKey(cleanInput);
      if (offlineCheck.valid) {
        check = {
          valid: true,
          itemId: offlineCheck.key,
          email: customerEmail || 'Registered Customer',
          itemName: 'Goshi CLI Pro',
          verifiedVia: offlineCheck.isMaster ? 'Master Administrator Key' : 'Cryptographic Signature',
          isMaster: offlineCheck.isMaster
        };
      }
    }

    // Otherwise, verify live with Cloudflare D1
    if (!check) {
      check = await this.verifyWithCloudflare(cleanInput, customerEmail);
    }

    if (!check.valid) {
      return { success: false, reason: check.reason };
    }

    let targetFile = this.licenseFile;
    try {
      if (!fs.existsSync(this.goshiDir)) {
        try {
          fs.mkdirSync(this.goshiDir, { recursive: true });
        } catch (dirErr) {
          if (!fs.existsSync(this.localGoshiDir)) {
            fs.mkdirSync(this.localGoshiDir, { recursive: true });
          }
          targetFile = this.localLicenseFile;
        }
      }
    } catch (e) {
      targetFile = this.localLicenseFile;
      if (!fs.existsSync(this.localGoshiDir)) {
        fs.mkdirSync(this.localGoshiDir, { recursive: true });
      }
    }

    try {
      const machineId = this.getMachineFingerprint();
      const activationData = {
        key: check.itemId || cleanInput,
        itemId: check.itemId || cleanInput,
        email: check.email || customerEmail || 'Registered Customer',
        itemName: check.itemName || 'Goshi CLI',
        tier: 'PRO',
        activatedAt: new Date().toISOString(),
        machineId: machineId,
        verifiedVia: check.verifiedVia || 'AIX Hub Cloudflare D1 Database',
        features: ['all_libraries', 'bytecode_armor', 'cloud_updater', 'unlimited_builds']
      };

      const signature = crypto.createHmac('sha256', SECRET_SALT)
        .update(`${activationData.key}|${machineId}|PRO`)
        .digest('hex');

      activationData.signature = signature;
      const obfuscated = Buffer.from(this.xorCipher(JSON.stringify(activationData), SECRET_SALT)).toString('base64');

      try {
        fs.writeFileSync(targetFile, obfuscated, 'utf8');
      } catch (writeErr) {
        if (!fs.existsSync(this.localGoshiDir)) {
          fs.mkdirSync(this.localGoshiDir, { recursive: true });
        }
        fs.writeFileSync(this.localLicenseFile, obfuscated, 'utf8');
      }

      return {
        success: true,
        tier: 'PRO',
        itemId: activationData.itemId,
        email: activationData.email,
        itemName: activationData.itemName,
        verifiedVia: activationData.verifiedVia,
        activatedAt: activationData.activatedAt
      };
    } catch (e) {
      return { success: false, reason: `Failed to write local license file: ${e.message}` };
    }
  }

  /**
   * Reads and verifies the current machine license (Runs 100% offline via hardware signature)
   */
  getLicenseStatus() {
    let activeFile = null;
    if (fs.existsSync(this.licenseFile)) {
      activeFile = this.licenseFile;
    } else if (fs.existsSync(this.localLicenseFile)) {
      activeFile = this.localLicenseFile;
    }

    if (!activeFile) {
      return {
        isPro: false,
        tier: 'FREE',
        tierName: 'Community Edition',
        message: 'Free Community Edition (Single-File Java Components)'
      };
    }

    try {
      const rawB64 = fs.readFileSync(activeFile, 'utf8').trim();
      const decodedJson = this.xorCipher(Buffer.from(rawB64, 'base64').toString('utf8'), SECRET_SALT);
      const data = JSON.parse(decodedJson);

      // Verify Hardware Machine Signature
      const currentMachine = this.getMachineFingerprint();
      const expectedSig = crypto.createHmac('sha256', SECRET_SALT)
        .update(`${data.key}|${data.machineId}|PRO`)
        .digest('hex');

      if (data.signature !== expectedSig) {
        return { isPro: false, tier: 'FREE', tierName: 'Community Edition', error: 'Signature mismatch / License tampered' };
      }

      // Check machine mismatch (if copied to another machine without activating)
      if (data.machineId !== currentMachine && data.key !== 'GOSHI-PRO-ABID-BHATTI-MASTER-2027') {
        return {
          isPro: false,
          tier: 'FREE',
          tierName: 'Community Edition',
          error: 'Machine mismatch. Please activate on this machine: goshi activate <ITEM_ID> <EMAIL>'
        };
      }

      return {
        isPro: true,
        tier: 'PRO',
        tierName: 'PRO Lifetime Edition',
        key: data.key,
        itemId: data.itemId || data.key,
        email: data.email || 'Registered Customer',
        itemName: data.itemName || 'Goshi CLI',
        verifiedVia: data.verifiedVia || 'AIX Hub Cloudflare D1 Database',
        activatedAt: data.activatedAt,
        features: data.features || ['all_libraries', 'bytecode_armor', 'cloud_updater', 'unlimited_builds']
      };
    } catch (e) {
      return {
        isPro: false,
        tier: 'FREE',
        tierName: 'Community Edition',
        error: `License read error: ${e.message}`
      };
    }
  }

  /**
   * Returns true if Goshi CLI has an active PRO license
   */
  isPro() {
    const status = this.getLicenseStatus();
    return status.isPro === true;
  }

  /**
   * Prints the locked banner when an external library is blocked in Free tier
   */
  static printLibraryLockedBanner(detectedLibs = []) {
    const libNames = detectedLibs.map(l => typeof l === 'string' ? path.basename(l) : (l.name || path.basename(l.path || 'lib'))).slice(0, 5).join(', ');
    console.log(`
${c.red}${c.bold}╔═════════════════════════════════════════════════════════════════════════════╗
║                      🔒 GOSHI CLI - PRO FEATURE LOCKED                      ║
╠═════════════════════════════════════════════════════════════════════════════╣${c.reset}
  ${c.yellow}External libraries (.jar / .aar) detected in your project!${c.reset}
  ${c.white}Found:${c.reset} ${c.cyan}[${libNames || 'External JAR/AAR Dependencies'}]${c.reset}

  ${c.white}The ${c.green}${c.bold}FREE Community Edition${c.reset} supports pure single-file Java extensions.
  To compile external JAR/AAR libraries and merge multi-dex with D8,
  you need ${c.magenta}${c.bold}GOSHI CLI PRO (Lifetime Access)${c.reset}.

  ${c.cyan}What's Unlocked in PRO:${c.reset}
    ${c.green}✔${c.reset} Unlimited External .JAR and .AAR Libraries
    ${c.green}✔${c.reset} Multi-Library Dexing & Smart Packaging (Google D8)
    ${c.green}✔${c.reset} 2027 Bytecode Armor & Anti-Decompile Protection (--shield)
    ${c.green}✔${c.reset} 1-Click Maven Cloud Library Upgrades (update-libs)
    ${c.green}✔${c.reset} Unlimited Production AIX Builds Forever

  ${c.yellow}👉 Claim / Buy Goshi CLI on Store:${c.reset} ${c.bold}https://aixhub.store/?item=Goshi%20CLI${c.reset}
  ${c.yellow}👉 Already have your Item ID?${c.reset}      ${c.bold}goshi activate <ITEM_ID> <EMAIL>${c.reset}
${c.red}${c.bold}╚═════════════════════════════════════════════════════════════════════════════╝${c.reset}
`);
  }

  /**
   * Prints the locked banner when Bytecode Shield is blocked in Free tier
   */
  static printShieldLockedBanner() {
    console.log(`
${c.red}${c.bold}╔═════════════════════════════════════════════════════════════════════════════╗
║                 🔒 2027 BYTECODE SHIELD - PRO FEATURE LOCKED                ║
╠═════════════════════════════════════════════════════════════════════════════╣${c.reset}
  ${c.yellow}Anti-Decompilation & String Encryption (--shield) requires GOSHI CLI PRO!${c.reset}

  ${c.white}In Free Edition, compile without the ${c.cyan}--shield${c.reset} flag:
    ${c.cyan}goshi build${c.reset}

  ${c.yellow}👉 Unlock Bytecode Armor at:${c.reset} ${c.bold}https://aixhub.store/?item=Goshi%20CLI${c.reset}
  ${c.yellow}👉 Already have your Item ID?${c.reset}   ${c.bold}goshi activate <ITEM_ID> <EMAIL>${c.reset}
${c.red}${c.bold}╚═════════════════════════════════════════════════════════════════════════════╝${c.reset}
`);
  }

  /**
   * Prints the locked banner when Cloud Upgrades is blocked in Free tier
   */
  static printCloudLockedBanner() {
    console.log(`
${c.red}${c.bold}╔═════════════════════════════════════════════════════════════════════════════╗
║             🔒 MAVEN CLOUD LIBRARY UPDATER - PRO FEATURE LOCKED             ║
╠═════════════════════════════════════════════════════════════════════════════╣${c.reset}
  ${c.yellow}Automated Maven Dependency Checking & 1-Click Upgrades require PRO!${c.reset}

  ${c.yellow}👉 Unlock Cloud Library Features:${c.reset} ${c.bold}https://aixhub.store/?item=Goshi%20CLI${c.reset}
  ${c.yellow}👉 Already have your Item ID?${c.reset}     ${c.bold}goshi activate <ITEM_ID> <EMAIL>${c.reset}
${c.red}${c.bold}╚═════════════════════════════════════════════════════════════════════════════╝${c.reset}
`);
  }
}

module.exports = LicenseManager;
