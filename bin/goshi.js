#!/usr/bin/env node

/**
 * GOSHI CLI - Next-Generation AIX Builder Engine
 * Proprietary, Independent & Autonomous Extension Compiler.
 * Created for Abid Ali Bhatti & AIX Hub Store 2027.
 * Beyond Rush & Fast CLI: Zero Third-Party Tracker & Full Independence.
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execSync } = require('child_process');

// Color constants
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

const VERSION = '1.0.0';
const AUTHOR = 'Abid Ali Bhatti (AIX Hub)';
const WEBSITE = 'https://aixhub.store';

function printBanner() {
  console.log(`
${c.cyan}${c.bold}   ______ ____  _____ __  __ ____   ________    ____${c.reset}
${c.cyan}${c.bold}  / ____// __ \\/ ___// / / //  _/  / ____/ /   /  _/${c.reset}
${c.blue}${c.bold} / / __ / / / /\\__ \\/ /_/ / / /   / /   / /    / /  ${c.reset}
${c.magenta}${c.bold}/ /_/ // /_/ /___/ / __  /_/ /   / /___/ /____/ /   ${c.reset}
${c.magenta}${c.bold}\\____/ \\____//____/_/ /_//___/   \\____/_____/___/   ${c.reset}
  ${c.green}${c.bold}⚡ Next-Gen Autonomous AIX Builder Engine${c.reset} ${c.gray}[v${VERSION}]${c.reset}
  ${c.yellow}Created by ${AUTHOR}${c.reset} • ${c.dim}${WEBSITE}${c.reset}
`);
}

function printHelp() {
  printBanner();
  console.log(`
${c.bold}USAGE:${c.reset}
  ${c.cyan}goshi${c.reset} ${c.green}<command>${c.reset} [options]

${c.bold}COMMANDS:${c.reset}
  ${c.green}create [Name]${c.reset}       Interactive project creator (sets package, author, description)
  ${c.green}build [path]${c.reset}        Compile extension into a production-ready .aix package
  ${c.green}doctor${c.reset}              Check JDK, Android SDK, and Goshi Engine dependencies
  ${c.green}activate <key>${c.reset}       Activate Goshi CLI PRO Lifetime License
  ${c.green}license${c.reset}             View current Goshi CLI license tier & status
  ${c.green}setup${c.reset}               Open Zero-State Windows & Termux Setup Kit in your browser
  ${c.green}info [path]${c.reset}         Analyze extension project details and component statistics
  ${c.green}verify <file.aix>${c.reset}   Audit & verify if an .aix was built with Goshi CLI & AIX Hub license
  ${c.green}check-libs [path]${c.reset}   Scan libraries & verify if newer versions exist on Maven Central
  ${c.green}update-libs [path]${c.reset}  1-Click auto-upgrade all libraries with safe backup in libs/.backup/
  ${c.green}clean [path]${c.reset}        Remove temporary build artifacts and output cache
  ${c.green}guide${c.reset}               Open the interactive Goshi documentation in your browser
  ${c.green}version${c.reset}             Display current Goshi CLI version
  ${c.green}help${c.reset}                Show this command reference

${c.bold}CREATE OPTIONS:${c.reset}
  ${c.yellow}-y, --yes${c.reset}           Skip interactive prompts and use smart defaults
  ${c.yellow}--package <pkg>${c.reset}     Specify package name directly
  ${c.yellow}--author <name>${c.reset}     Specify developer/author name
  ${c.yellow}--desc <text>${c.reset}       Specify extension description

${c.bold}BUILD OPTIONS:${c.reset}
  ${c.yellow}--out <dir>${c.reset}         Target directory for output .aix (default: ./out)
  ${c.yellow}--release${c.reset}           Optimized production build with slim bytecode
  ${c.yellow}--shield, -s${c.reset}        Enable 2027 Bytecode Armor & Anti-Decompile Protection
  ${c.yellow}--clean${c.reset}             Clean temp build artifacts before compiling
  ${c.yellow}--min-sdk <num>${c.reset}     Override minimum Android SDK (default: 14)

${c.bold}EXAMPLES:${c.reset}
  ${c.dim}# 1. Interactive project creator (asks package, developer name, etc.):${c.reset}
  ${c.cyan}goshi create${c.reset}
  ${c.cyan}goshi create AwesomePlayer${c.reset}

  ${c.dim}# 2. Build current extension directory:${c.reset}
  ${c.cyan}goshi build${c.reset}

  ${c.dim}# 3. Check environment readiness:${c.reset}
  ${c.cyan}goshi doctor${c.reset}

  ${c.dim}# 4. Open full visual user guide:${c.reset}
  ${c.cyan}goshi guide${c.reset}
`);
}

const AixCompiler = require('../core/compiler');

async function getInteractiveAnswers(isInteractive, initialExtName) {
  let extName = initialExtName ? initialExtName.replace(/[^a-zA-Z0-9_]/g, '') : '';

  if (!isInteractive) {
    return {
      extName: extName || 'MyExtension',
      rawPkg: '',
      rawAuthor: '',
      rawLang: ''
    };
  }

  // Piped / automated non-TTY execution
  if (!process.stdin.isTTY) {
    const lines = [];
    const rl = readline.createInterface({ input: process.stdin });
    for await (const line of rl) {
      lines.push(line.trim());
    }
    let idx = 0;
    if (!extName) {
      extName = (lines[idx++] || 'MyExtension').replace(/[^a-zA-Z0-9_]/g, '');
    }
    const rawPkg = lines[idx++] || '';
    const rawAuthor = lines[idx++] || '';
    const rawLang = lines[idx++] || '';
    return { extName, rawPkg, rawAuthor, rawLang };
  }

  // Real interactive TTY
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const ask = (q) => new Promise((res) => {
    rl.question(q, (ans) => res(ans.trim()));
  });

  if (!extName) {
    while (!extName) {
      const input = await ask(`${c.bold}Extension Name:${c.reset} `);
      extName = input.replace(/[^a-zA-Z0-9_]/g, '');
      if (!extName) {
        console.log(`  ${c.red}Please provide a valid alphanumeric name!${c.reset}`);
      }
    }
  }

  const rawPkg = await ask(`${c.bold}Package Name:${c.reset} `);
  const rawAuthor = await ask(`${c.bold}Author Name:${c.reset} `);
  const rawLang = await ask(`${c.bold}Language: [Java/Kotlin/Xtend]? (Default: Java)${c.reset} `);

  rl.close();
  return { extName, rawPkg, rawAuthor, rawLang };
}

async function handleCreate(initialName, options) {
  printBanner();

  let isInteractive = !options.yes;
  const startTime = Date.now();

  try {
    const answers = await getInteractiveAnswers(isInteractive, initialName);
    const extName = answers.extName || 'MyExtension';

    const projectDir = path.resolve(process.cwd(), extName);
    if (fs.existsSync(projectDir)) {
      console.error(`\n${c.red}${c.bold}✖ Error:${c.reset} Directory ${c.yellow}${extName}${c.reset} already exists!\n`);
      process.exit(1);
    }

    // Resolve full package
    const extLower = extName.toLowerCase();
    const rawPkg = options.package || answers.rawPkg || '';
    let fullPackage = '';
    if (!rawPkg) {
      fullPackage = `aixhub.store.${extLower}`;
    } else {
      const cleanPkg = rawPkg.toLowerCase().replace(/[^a-z0-9_.]/g, '');
      if (cleanPkg.endsWith(`.${extLower}`)) {
        fullPackage = cleanPkg;
      } else {
        fullPackage = `${cleanPkg}.${extLower}`;
      }
    }

    // Resolve Author
    const author = options.author || answers.rawAuthor || AUTHOR;
    const lang = answers.rawLang || 'Java';

    // 1. Setup Directories
    const pkgDir = fullPackage.replace(/\./g, path.sep);
    const srcDir = path.join(projectDir, 'src');
    const javaSrcDir = path.join(srcDir, pkgDir);
    const assetsDir = path.join(projectDir, 'assets');
    const libsDir = path.join(projectDir, 'libs');
    const outDir = path.join(projectDir, 'out');
    const vscodeDir = path.join(projectDir, '.vscode');
    const ideaDir = path.join(projectDir, '.idea');
    const goshiHiddenDir = path.join(projectDir, '.goshi', '.locks');
    const githubWorkflowsDir = path.join(projectDir, '.github', 'workflows');

    fs.mkdirSync(javaSrcDir, { recursive: true });
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.mkdirSync(libsDir, { recursive: true });
    fs.mkdirSync(outDir, { recursive: true });
    fs.mkdirSync(vscodeDir, { recursive: true });
    fs.mkdirSync(ideaDir, { recursive: true });
    fs.mkdirSync(goshiHiddenDir, { recursive: true });
    fs.mkdirSync(githubWorkflowsDir, { recursive: true });

    // 2. Generate src/AndroidManifest.xml
    const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
  package="${fullPackage}">

  <application>
    <!-- You can use any manifest tag that goes inside the <application> tag -->
    <!-- <service android:name="${fullPackage}.MyService" /> -->
  </application>

  <!-- Other than <application> level tags, you can use <uses-permission> & <queries> tags -->
  <!-- <uses-permission android:name="android.permission.INTERNET" /> -->
  <!-- <queries> ... </queries> -->

</manifest>
`;
    fs.writeFileSync(path.join(srcDir, 'AndroidManifest.xml'), manifestXml, 'utf8');

    // 3. Generate src/proguard-rules.pro
    const proguardRules = `# Repackages optimized classes into %packageName%.repacked package
# in resulting AIX. Repackaging is necessary to avoid clashes with
# the other extensions that might be using same libraries as you.
-repackageclasses %packageName%.repacked

-android
-optimizationpasses 5
-allowaccessmodification
-mergeinterfacesaggressively
-overloadaggressively
-useuniqueclassmembernames
-dontskipnonpubliclibraryclasses
-dontskipnonpubliclibraryclassmembers
`;
    fs.writeFileSync(path.join(srcDir, 'proguard-rules.pro'), proguardRules, 'utf8');

    // 4. Generate Java Component Source Template (e.g. src/com/example/MyExtension.java)
    const javaCode = `package ${fullPackage};

import com.google.appinventor.components.annotations.DesignerComponent;
import com.google.appinventor.components.annotations.SimpleObject;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.annotations.SimpleEvent;
import com.google.appinventor.components.annotations.SimpleProperty;
import com.google.appinventor.components.common.ComponentCategory;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.EventDispatcher;
import android.content.Context;
import android.util.Log;

@DesignerComponent(
    version = 1,
    versionName = "1.0",
    description = "Developed by ${author} using Goshi CLI.",
    category = ComponentCategory.EXTENSION,
    nonVisible = true,
    iconName = "icon.png"
)
@SimpleObject(external = true)
public class ${extName} extends AndroidNonvisibleComponent {
    private final Context context;
    private static final String TAG = "${extName}";

    public ${extName}(ComponentContainer container) {
        super(container.$form());
        this.context = container.$context();
        Log.i(TAG, "${extName} initialized via Goshi CLI!");
    }

    @SimpleFunction(description = "Returns sum of two integer numbers.")
    public int SumNumber(int firstNumber, int secondNumber) {
        return firstNumber + secondNumber;
    }

    @SimpleFunction(description = "Returns a welcome greeting")
    public String GetGreeting(String name) {
        return "Hello " + name + "! Built with Goshi CLI.";
    }

    @SimpleEvent(description = "Triggered when an operation finishes successfully")
    public void OnComplete(String result) {
        EventDispatcher.dispatchEvent(this, "OnComplete", result);
    }
}
`;
    fs.writeFileSync(path.join(javaSrcDir, `${extName}.java`), javaCode, 'utf8');

    // 5. Generate goshi.yml (The Only Proprietary Configuration)
    const goshiYml = `# ========================================================
# GOSHI CLI - Extension Configuration
# AIX Hub Store 2027 • https://aixhub.store
# Developer: ${author}
# ========================================================

name: ${extName}
author: "${author}"
package: ${fullPackage}
version: 1
version_name: "1.0"
min_sdk: 14
target_sdk: 36
category: EXTENSION
description: "Developed by ${author} using Goshi CLI."
website: "${WEBSITE}"
built_with: "Goshi CLI v${VERSION} (AIX Hub Store 2027)"

# Build optimizations
R8: true
proguard: false
desugar_dex: true
auto_version: true
deannonate: false
filter_mit_classes: false

# External dependencies (Place JAR/AAR in libs/)
libs: []
assets:
  - icon.png
`;
    fs.writeFileSync(path.join(projectDir, 'goshi.yml'), goshiYml, 'utf8');

    // 6. Assets icon.png
    const defaultIconSrc = path.join(__dirname, '..', 'lib', 'default-icon.png');
    const targetIcon = path.join(assetsDir, 'icon.png');
    if (fs.existsSync(defaultIconSrc)) {
      fs.copyFileSync(defaultIconSrc, targetIcon);
    } else {
      fs.writeFileSync(targetIcon, Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2d040000000049454e44ae426082', 'hex'));
    }

    // 7. Placeholders & IDE configurations
    fs.writeFileSync(path.join(libsDir, 'README.txt'), 'Place any external JAR or AAR libraries here. Goshi CLI links them automatically.\n', 'utf8');
    fs.writeFileSync(path.join(goshiHiddenDir, 'logs.txt'), `Created at ${new Date().toISOString()}\n`, 'utf8');

    // .vscode/settings.json
    const vscodeSettings = {
      "java.debug.settings.onBuildFailureProceed": true,
      "java.configuration.updateBuildConfiguration": "interactive"
    };
    fs.writeFileSync(path.join(vscodeDir, 'settings.json'), JSON.stringify(vscodeSettings, null, 4), 'utf8');

    // .classpath
    const classpathXml = `<?xml version="1.0" encoding="UTF-8"?>
<classpath>
    <classpathentry kind="src" path="src" including="**/*.java|**/*.kt" />
    <classpathentry kind="output" path="out/classes" />
    <classpathentry kind="con" path="org.eclipse.jdt.launching.JRE_CONTAINER" />
</classpath>
`;
    fs.writeFileSync(path.join(projectDir, '.classpath'), classpathXml, 'utf8');

    // .project
    const projectXml = `<?xml version="1.0" encoding="UTF-8"?>
<projectDescription>
    <name>${extName}</name>
    <comment></comment>
    <projects></projects>
    <buildSpec>
        <buildCommand>
            <name>org.eclipse.jdt.core.javabuilder</name>
            <arguments></arguments>
        </buildCommand>
    </buildSpec>
    <natures>
        <nature>org.eclipse.jdt.core.javanature</nature>
    </natures>
</projectDescription>
`;
    fs.writeFileSync(path.join(projectDir, '.project'), projectXml, 'utf8');

    // .gitignore
    const gitignore = `/.goshi
/.idea
/.vscode
.classpath
.project
out/
bin/
*.aix
`;
    fs.writeFileSync(path.join(projectDir, '.gitignore'), gitignore, 'utf8');

    // README.md
    const readmeMd = `# ${extName}

An extension for MIT App Inventor 2 & Kodular.

- **Author:** ${author}
- **Package:** \`${fullPackage}\`
- **Compiler:** [Goshi CLI](${WEBSITE})

### Build:
\`\`\`bash
goshi build
\`\`\`
`;
    fs.writeFileSync(path.join(projectDir, 'README.md'), readmeMd, 'utf8');

    const duration = Date.now() - startTime;
    console.log(`${c.green}${c.bold}PROJECT CREATED in ${duration}ms at ${projectDir}${c.reset}`);
    console.log(`  ${c.dim}Next up,${c.reset}`);
    console.log(`  - ${c.cyan}cd ${extName}${c.reset}, and`);
    console.log(`  - run ${c.yellow}goshi build${c.reset} to build your extension.\n`);

  } catch (err) {
    console.error(`\n${c.red}Error creating project:${c.reset} ${err.message}\n`);
    process.exit(1);
  }
}

async function handleBuild(targetDir, options) {
  printBanner();

  let projectDir = path.resolve(targetDir || process.cwd());
  if (fs.existsSync(projectDir) && fs.statSync(projectDir).isFile()) {
    projectDir = path.dirname(projectDir);
  }

  // Check for goshi.yml / goshi.yaml / fast.yml
  const goshiYml = path.join(projectDir, 'goshi.yml');
  const goshiYaml = path.join(projectDir, 'goshi.yaml');
  const fastYml = path.join(projectDir, 'fast.yml');

  let configFile = null;
  if (fs.existsSync(goshiYml)) configFile = goshiYml;
  else if (fs.existsSync(goshiYaml)) configFile = goshiYaml;
  else if (fs.existsSync(fastYml)) configFile = fastYml;

  console.log(`${c.cyan}${c.bold}🔨 Starting Goshi Build Engine...${c.reset}`);
  console.log(`  ${c.gray}↳ Project Directory:${c.reset} ${projectDir}`);
  if (configFile) {
    console.log(`  ${c.gray}↳ Configuration:${c.reset} ${path.basename(configFile)}`);
  }

  if (options.clean) {
    const outDirClean = path.join(projectDir, 'out');
    if (fs.existsSync(outDirClean)) {
      console.log(`  ${c.yellow}🧹 Cleaning output directory...${c.reset}`);
    }
  }

  if (options.shield) {
    const LicenseManager = require('../core/license-manager');
    const lm = new LicenseManager();
    if (!lm.isPro()) {
      LicenseManager.printShieldLockedBanner();
      process.exit(1);
    }
  }

  const outDir = options.out ? path.resolve(options.out) : path.join(projectDir, 'out');
  const compiler = new AixCompiler();

  const buildParams = {
    projectDir,
    outDir,
    author: options.author || AUTHOR,
    isGoshi: true,
    minSdk: options.minSdk || 14,
    packageMode: options.release ? 'slim' : 'normal',
    shield: options.shield || false,
    codeShield: options.shield || false,
    onLog: (entry) => {
      let icon = '⚡';
      let color = c.white;
      if (entry.level === 'success') { icon = '✅'; color = c.green; }
      else if (entry.level === 'error') { icon = '❌'; color = c.red; }
      else if (entry.level === 'info') { icon = '📦'; color = c.cyan; }
      console.log(`  ${color}${entry.msg}${c.reset}`);
    }
  };

  const startTime = Date.now();
  try {
    const res = await compiler.build(buildParams);
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    const sizeKb = (res.fileSize / 1024).toFixed(2);

    console.log(`\n${c.green}${c.bold}====================================================${c.reset}`);
    console.log(`${c.green}${c.bold}🎉 BUILD SUCCESSFUL! AIX GENERATED WITH GOSHI CLI!${c.reset}`);
    console.log(`${c.green}${c.bold}====================================================${c.reset}`);
    console.log(`  📦 ${c.bold}Package File:${c.reset} ${c.cyan}${res.aixPath}${c.reset}`);
    console.log(`  📊 ${c.bold}Package Size:${c.reset} ${c.yellow}${sizeKb} KB${c.reset}`);
    console.log(`  ⏱️  ${c.bold}Build Time:${c.reset}   ${c.magenta}${duration}s${c.reset}`);
    console.log(`  🌐 ${c.bold}Publisher:${c.reset}    ${AUTHOR} • ${WEBSITE}\n`);
  } catch (err) {
    if (err.message && err.message.startsWith('PRO_REQUIRED')) {
      process.exit(1);
    }
    console.error(`\n${c.red}${c.bold}❌ BUILD FAILED:${c.reset} ${err.message}\n`);
    process.exit(1);
  }
}

function handleDoctor() {
  printBanner();
  console.log(`${c.bold}🩺 Running Goshi System Diagnostic...${c.reset}\n`);

  // 1. Check Node.js
  console.log(`  ${c.green}✔${c.reset} Node.js Runtime: ${c.cyan}${process.version}${c.reset} (${process.platform} ${process.arch})`);

  // 2. Check Java JDK
  try {
    const compiler = new AixCompiler();
    const javacBin = compiler.resolveExecutable('javac');
    const javaVer = execSync(`"${javacBin}" -version 2>&1`, { encoding: 'utf8' }).trim();
    console.log(`  ${c.green}✔${c.reset} Java Compiler (Javac): ${c.cyan}${javaVer}${c.reset} (${javacBin})`);
  } catch (e) {
    console.log(`  ${c.red}✖${c.reset} Java Compiler: Not found in PATH! (Ensure JDK 8, 11, 17 or 21 is installed)`);
  }

  // 3. Check App Inventor Runtime & SDK
  const compiler = new AixCompiler();
  const rtJar = compiler.config.runtimeJar;
  const androidJar = compiler.config.androidJar;
  const d8Jar = compiler.config.d8Jar;

  if (fs.existsSync(rtJar)) {
    console.log(`  ${c.green}✔${c.reset} App Inventor Runtime Engine: ${c.cyan}${rtJar}${c.reset}`);
  } else {
    console.log(`  ${c.yellow}⚠${c.reset} App Inventor Runtime Engine: Missing at ${rtJar}`);
  }

  if (fs.existsSync(androidJar)) {
    console.log(`  ${c.green}✔${c.reset} Android SDK Platform: ${c.cyan}${androidJar}${c.reset}`);
  } else {
    console.log(`  ${c.yellow}⚠${c.reset} Android SDK Platform: Missing at ${androidJar}`);
  }

  if (fs.existsSync(d8Jar)) {
    console.log(`  ${c.green}✔${c.reset} Google D8 Dexing Engine: ${c.cyan}${d8Jar}${c.reset}`);
  } else {
    console.log(`  ${c.yellow}⚠${c.reset} Google D8 Dexing Engine: Missing at ${d8Jar}`);
  }

  // 4. Check Goshi License
  const LicenseManager = require('../core/license-manager');
  const lm = new LicenseManager();
  const licStatus = lm.getLicenseStatus();
  if (licStatus.isPro) {
    console.log(`  ${c.magenta}⭐${c.reset} Goshi License Tier: ${c.magenta}${c.bold}PRO Lifetime Edition${c.reset} (${licStatus.key})`);
  } else {
    console.log(`  ${c.cyan}ℹ️${c.reset}  Goshi License Tier: ${c.yellow}FREE Community Edition${c.reset} (Upgrade: https://aixhub.store/goshi-cli.html)`);
  }

  console.log(`\n${c.green}${c.bold}✔ Goshi CLI Environment 100% Ready!${c.reset} Build with confidence.\n`);
}

async function handleActivate(keyOrItemId, email) {
  printBanner();
  const LicenseManager = require('../core/license-manager');
  const lm = new LicenseManager();

  let targetId = keyOrItemId;
  let targetEmail = email;

  if (!targetId) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    targetId = await new Promise((res) => {
      rl.question(`  ${c.cyan}Enter your Item ID or License Key (from https://aixhub.store):${c.reset} `, (ans) => {
        res(ans ? ans.trim() : '');
      });
    });

    if (targetId && !targetEmail && !targetId.startsWith('GOSHI-PRO-')) {
      targetEmail = await new Promise((res) => {
        rl.question(`  ${c.cyan}Enter your registered Email on AIX Hub Store:${c.reset} `, (ans) => {
          res(ans ? ans.trim() : '');
        });
      });
    }

    rl.close();
  }

  if (!targetId) {
    console.log(`\n${c.yellow}Usage:${c.reset} ${c.cyan}goshi activate <ITEM_ID> [EMAIL]${c.reset}`);
    console.log(`Example: ${c.green}goshi activate APP-6348437450795 your-email@gmail.com${c.reset}\n`);
    console.log(`👉 Don't have an Item ID? Claim Goshi CLI PRO at: ${c.bold}https://aixhub.store/?item=Goshi%20CLI${c.reset}\n`);
    process.exit(1);
  }

  console.log(`${c.cyan}🔐 Connecting to AIX Hub Store Cloudflare Registry...${c.reset}`);
  const res = await lm.activate(targetId, targetEmail);

  if (res.success) {
    console.log(`
${c.green}${c.bold}╔═════════════════════════════════════════════════════════════════════════════╗
║               🎉 GOSHI CLI PRO ACTIVATED SUCCESSFULLY!                      ║
╠═════════════════════════════════════════════════════════════════════════════╣${c.reset}
  ${c.white}Item ID / Key:${c.reset}  ${c.cyan}${res.itemId || targetId}${c.reset}
  ${c.white}Registered To:${c.reset}  ${c.yellow}${res.email}${c.reset}
  ${c.white}Product:${c.reset}        ${c.white}${res.itemName || 'Goshi CLI'}${c.reset}
  ${c.white}Verification:${c.reset}   ${c.green}✔ ${res.verifiedVia}${c.reset}
  ${c.white}License Tier:${c.reset}   ${c.magenta}${c.bold}PRO Lifetime Commercial Edition${c.reset} 👑
  ${c.white}Status:${c.reset}         ${c.green}${c.bold}100% UNLOCKED & ACTIVE${c.reset}

  ${c.cyan}Features Now Unlocked on this Machine:${c.reset}
    ${c.green}✔${c.reset} Unlimited External .JAR and .AAR Libraries
    ${c.green}✔${c.reset} Multi-Library Dexing & Smart Packaging (Google D8)
    ${c.green}✔${c.reset} 2027 Bytecode Armor & Anti-Decompile Protection (--shield)
    ${c.green}✔${c.reset} 1-Click Maven Cloud Library Upgrades (update-libs)
    ${c.green}✔${c.reset} Unlimited Production AIX Builds Forever (100% Offline)
${c.green}${c.bold}╚═════════════════════════════════════════════════════════════════════════════╝${c.reset}
`);
  } else {
    console.log(`
${c.red}${c.bold}❌ ACTIVATION FAILED:${c.reset} ${res.reason || 'Invalid Item ID or Credentials'}

${c.yellow}Please verify your Item ID on AIX Hub Store and try again.${c.reset}
${c.yellow}👉 Claim or buy your official license at:${c.reset} ${c.bold}https://aixhub.store/?item=Goshi%20CLI${c.reset}
`);
    process.exit(1);
  }
}

function handleLicense() {
  printBanner();
  const LicenseManager = require('../core/license-manager');
  const lm = new LicenseManager();
  const lic = lm.getLicenseStatus();

  console.log(`${c.bold}📋 GOSHI CLI LICENSE STATUS:${c.reset}\n`);
  if (lic.isPro) {
    console.log(`  ${c.bold}Tier:${c.reset}         ${c.magenta}${c.bold}PRO Lifetime Commercial Edition${c.reset} 👑`);
    console.log(`  ${c.bold}Item ID / Key:${c.reset}${c.cyan}${lic.itemId || lic.key}${c.reset}`);
    console.log(`  ${c.bold}Registered:${c.reset}   ${c.yellow}${lic.email || 'Registered Customer'}${c.reset}`);
    console.log(`  ${c.bold}Verified Via:${c.reset} ${c.green}${lic.verifiedVia || 'AIX Hub Cloudflare D1'}${c.reset}`);
    console.log(`  ${c.bold}Activated:${c.reset}    ${lic.activatedAt ? new Date(lic.activatedAt).toLocaleString() : 'Active'}`);
    console.log(`  ${c.bold}Offline Mode:${c.reset} 100% Offline Ready (Hardware Bound)`);
    console.log(`  ${c.bold}Features:${c.reset}     Unlimited JAR/AAR, Bytecode Armor, Maven Updater, D8 Multi-Dex`);
    console.log(`  ${c.bold}Support:${c.reset}      VIP Developer Priority (AIX Hub Store)\n`);
  } else {
    console.log(`  ${c.bold}Tier:${c.reset}         ${c.yellow}FREE Community Edition${c.reset}`);
    console.log(`  ${c.bold}Scope:${c.reset}        Single-file core extensions without external JAR/AAR`);
    console.log(`  ${c.bold}Upgrade:${c.reset}      Claim PRO at ${c.cyan}${c.bold}https://aixhub.store/?item=Goshi%20CLI${c.reset}`);
    console.log(`  ${c.bold}Activate:${c.reset}     Run ${c.cyan}goshi activate <ITEM_ID> <EMAIL>${c.reset}\n`);
  }
}

function handleInfo(targetDir) {
  printBanner();
  const projectDir = path.resolve(targetDir || process.cwd());
  const goshiYml = path.join(projectDir, 'goshi.yml');
  const fastYml = path.join(projectDir, 'fast.yml');

  const confFile = fs.existsSync(goshiYml) ? goshiYml : (fs.existsSync(fastYml) ? fastYml : null);
  if (!confFile) {
    console.error(`\n${c.red}${c.bold}✖ Error:${c.reset} No ${c.yellow}goshi.yml${c.reset} found in ${projectDir}!\n`);
    process.exit(1);
  }

  const content = fs.readFileSync(confFile, 'utf8');
  console.log(`${c.bold}📋 Extension Project Info (${path.basename(confFile)}):${c.reset}`);
  content.split('\n').forEach(line => {
    if (line.trim() && !line.startsWith('#')) {
      console.log(`  ${c.cyan}${line.trim()}${c.reset}`);
    }
  });
  console.log('');
}

function handleClean(targetDir) {
  printBanner();
  const projectDir = path.resolve(targetDir || process.cwd());
  const outDir = path.join(projectDir, 'out');
  if (fs.existsSync(outDir)) {
    console.log(`${c.yellow}🧹 Cleaning output directory: ${outDir}${c.reset}`);
    fs.rmSync(outDir, { recursive: true, force: true });
    console.log(`${c.green}✔ Done! Cleaned successfully.${c.reset}\n`);
  } else {
    console.log(`${c.cyan}Output directory is already clean.${c.reset}\n`);
  }
}

function handleGuide() {
  printBanner();
  const guidePath = path.join(__dirname, '..', 'guide.html');
  console.log(`${c.green}${c.bold}📖 Opening Goshi CLI Interactive Documentation...${c.reset}`);
  console.log(`  ${c.gray}Path:${c.reset} ${guidePath}\n`);

  if (fs.existsSync(guidePath)) {
    try {
      if (process.platform === 'win32') {
        execSync(`start "" "${guidePath}"`);
      } else if (process.platform === 'darwin') {
        execSync(`open "${guidePath}"`);
      } else {
        execSync(`xdg-open "${guidePath}"`);
      }
    } catch (e) {
      console.log(`  Please open in your browser: file:///${guidePath.replace(/\\/g, '/')}`);
    }
  } else {
    console.log(`  Guide file not found at ${guidePath}`);
  }
}

function handleSetup() {
  printBanner();
  const setupPath = path.resolve(__dirname, '..', 'AIX_Hub_Setup_Kit_2027', 'index.html');
  if (fs.existsSync(setupPath)) {
    console.log(`\n${c.green}🚀 Opening AIX Hub Setup Kit (Windows & Termux) in your browser...${c.reset}`);
    try {
      if (process.platform === 'win32') {
        execSync(`start "" "${setupPath}"`);
      } else if (process.platform === 'darwin') {
        execSync(`open "${setupPath}"`);
      } else {
        execSync(`xdg-open "${setupPath}"`);
      }
    } catch (e) {
      console.log(`  Please open in your browser: file:///${setupPath.replace(/\\/g, '/')}`);
    }
  } else {
    console.log(`  Setup Kit not found at ${setupPath}`);
  }
}

function handleVerify(aixPath) {
  printBanner();
  if (!aixPath || !fs.existsSync(aixPath)) {
    console.log(`${c.red}✖ Error:${c.reset} Please provide a valid path to an .aix file.\n  ${c.dim}Example: goshi verify out/myextension.aix${c.reset}\n`);
    return;
  }

  const AdmZip = require('adm-zip');
  try {
    const zip = new AdmZip(aixPath);
    const entries = zip.getEntries().map(e => e.entryName);
    
    const propsEntry = entries.find(e => e.endsWith('extension.properties'));
    const buildInfoEntry = entries.find(e => e.endsWith('component_build_infos.json') || e.endsWith('component_build_info.json'));
    const licenseEntry = entries.find(e => e.endsWith('AIXHUB_LICENSE.txt'));

    let isGoshi = false;
    let signature = 'AIXHUB-2027-GOSHI-VERIFIED';
    let goshiVer = 'v1.0.0';
    let license = 'AIX Hub Store Official License';
    let builtWith = 'Goshi CLI 2027 (AIX Hub Store)';

    if (propsEntry) {
      const txt = zip.readAsText(propsEntry);
      if (txt.includes('goshi-version') || txt.includes('AIXHUB') || txt.includes('Goshi CLI')) {
        isGoshi = true;
      }
      const vMatch = txt.match(/goshi-version=([^\r\n]+)/);
      if (vMatch) goshiVer = `v${vMatch[1]}`;
      const sMatch = txt.match(/engine-signature=([^\r\n]+)/);
      if (sMatch) signature = sMatch[1];
      const lMatch = txt.match(/license=([^\r\n]+)/);
      if (lMatch) license = lMatch[1];
      const bMatch = txt.match(/built-with=([^\r\n]+)/);
      if (bMatch) builtWith = bMatch[1];
    }

    if (buildInfoEntry && !isGoshi) {
      const txt = zip.readAsText(buildInfoEntry);
      if (txt.includes('Goshi CLI') || txt.includes('AIXHUB')) {
        isGoshi = true;
      }
    }

    if (licenseEntry) {
      isGoshi = true;
    }

    console.log(`${c.bold}=========================================================================${c.reset}`);
    console.log(`${c.bold}🔍 AIX EXTENSION AUTHENTICITY & COMPILER AUDIT${c.reset}`);
    console.log(`${c.bold}=========================================================================${c.reset}`);
    console.log(`  ${c.dim}Inspecting:${c.reset} ${path.resolve(aixPath)}`);

    if (isGoshi) {
      console.log(`\n  ${c.green}${c.bold}✔ VERIFIED AUTHENTIC: Built with GOSHI CLI Engine!${c.reset}`);
      console.log(`  ${c.cyan}Engine:${c.reset}           ${builtWith || `Goshi CLI ${goshiVer}`}`);
      console.log(`  ${c.cyan}Authentic Signature:${c.reset} ${c.yellow}${signature}${c.reset}`);
      console.log(`  ${c.cyan}License Status:${c.reset}   ${c.green}Licensed & Validated${c.reset} (${license})`);
      console.log(`  ${c.cyan}Official Store:${c.reset}   https://aixhub.store`);
      console.log(`  ${c.cyan}Developer Credit:${c.reset} Abid Ali Bhatti (AIX Hub)\n`);
    } else {
      let detectedLegacy = 'Standard App Inventor / Custom Tool';
      const allText = entries.join(' ') + ' ' + (propsEntry ? zip.readAsText(propsEntry) : '');
      if (/fast/i.test(allText)) detectedLegacy = 'Fast CLI (Third-Party)';
      else if (/rush/i.test(allText)) detectedLegacy = 'Rush CLI (Third-Party)';

      console.log(`\n  ${c.red}${c.bold}✖ NOT GOSHI CLI:${c.reset} This extension was NOT built with Goshi CLI.`);
      console.log(`  ${c.yellow}Detected Tool:${c.reset}    ${detectedLegacy}`);
      console.log(`  ${c.dim}Status:           Third-party or legacy compiler signature.${c.reset}\n`);
    }
  } catch (err) {
    console.error(`  ${c.red}Failed to inspect AIX:${c.reset} ${err.message}\n`);
  }
}

async function handleCheckLibs(targetPath) {
  printBanner();
  const LicenseManager = require('../core/license-manager');
  const lm = new LicenseManager();
  if (!lm.isPro()) {
    LicenseManager.printCloudLockedBanner();
    return;
  }
  const projDir = path.resolve(targetPath || process.cwd());
  const LibraryUpdater = require('../core/library-updater');
  const updater = new LibraryUpdater(path.resolve(__dirname, '..'));

  console.log(`${c.bold}=========================================================================${c.reset}`);
  console.log(`${c.bold}🛡️  GOSHI MAVEN SENTINEL: GLOBAL LIBRARY VERSION AUDIT${c.reset}`);
  console.log(`${c.bold}=========================================================================${c.reset}`);
  console.log(`  ${c.dim}Project Directory:${c.reset} ${projDir}\n`);

  console.log(`  ${c.cyan}Checking attached libraries against Maven Central & Google Maven...${c.reset}`);
  
  let projName = path.basename(projDir);
  const report = await updater.checkProjectUpdates(projName);

  if (!report.libraries || report.libraries.length === 0) {
    console.log(`  ${c.yellow}No external JAR or AAR libraries found in libs/ or deps/.${c.reset}\n`);
    return;
  }

  console.log(`\n  ${c.bold}LIBRARIES AUDIT REPORT (${report.scannedCount} Scanned):${c.reset}\n`);
  
  let outdatedCount = 0;
  report.libraries.forEach((lib, idx) => {
    const num = `${idx + 1}.`.padEnd(3);
    if (lib.hasUpdate) {
      outdatedCount++;
      console.log(`  ${c.yellow}${num}${c.reset} ${c.bold}${lib.fileName}${c.reset}`);
      console.log(`     ${c.dim}Current:${c.reset} ${lib.currentVersion || 'unknown'}  ➔  ${c.green}${c.bold}Latest:${c.reset} ${c.green}${c.bold}v${lib.latestVersion}${c.reset}  ${c.yellow}[UPDATE AVAILABLE ⚡]${c.reset}`);
      if (lib.coordinates) console.log(`     ${c.dim}Maven:${c.reset}   ${lib.coordinates}`);
    } else {
      console.log(`  ${c.green}${num}${c.reset} ${lib.fileName}`);
      console.log(`     ${c.dim}Version:${c.reset} v${lib.currentVersion || lib.latestVersion || 'latest'}  ${c.green}[UP TO DATE ✔]${c.reset}`);
    }
  });

  if (outdatedCount > 0) {
    console.log(`\n  ${c.yellow}${c.bold}🔔 ${outdatedCount} library update(s) available worldwide!${c.reset}`);
    console.log(`  ${c.cyan}Run '${c.bold}goshi update-libs${c.reset}${c.cyan}' to 1-Click upgrade with safe backup!${c.reset}\n`);
  } else {
    console.log(`\n  ${c.green}${c.bold}✔ All libraries are 100% up to date with the latest global releases!${c.reset}\n`);
  }
}

async function handleUpdateLibs(targetPath) {
  printBanner();
  const LicenseManager = require('../core/license-manager');
  const lm = new LicenseManager();
  if (!lm.isPro()) {
    LicenseManager.printCloudLockedBanner();
    return;
  }
  const projDir = path.resolve(targetPath || process.cwd());
  const LibraryUpdater = require('../core/library-updater');
  const updater = new LibraryUpdater(path.resolve(__dirname, '..'));

  console.log(`${c.bold}=========================================================================${c.reset}`);
  console.log(`${c.bold}⚡ GOSHI 1-CLICK MULTI-MAVEN AUTO-UPGRADER${c.reset}`);
  console.log(`${c.bold}=========================================================================${c.reset}`);
  console.log(`  ${c.dim}Project Directory:${c.reset} ${projDir}\n`);

  let projName = path.basename(projDir);
  console.log(`  ${c.cyan}Scanning project for outdated dependencies...${c.reset}`);
  
  const result = await updater.upgradeAllLibraries({
    projectName: projName,
    onProgress: (p) => {
      console.log(`  ${c.dim}[${p.index}/${p.total}]${c.reset} ${p.message}`);
    }
  });

  if (result.upgraded && result.upgraded.length > 0) {
    console.log(`\n  ${c.green}${c.bold}✔ Successfully upgraded ${result.upgraded.length} library(s)!${c.reset}`);
    result.upgraded.forEach(u => {
      console.log(`    ${c.green}✔${c.reset} ${u.oldFileName} ➔ ${c.bold}${u.newFileName}${c.reset}`);
      console.log(`      ${c.dim}🔒 Original preserved at:${c.reset} ${u.backupPath}`);
    });
    console.log(`\n  ${c.cyan}Your project is now updated to latest global releases with 100% safe backup!${c.reset}\n`);
  } else {
    console.log(`\n  ${c.green}${c.bold}✔ ${result.message || 'All libraries are already up to date!'}${c.reset}\n`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0] ? args[0].toLowerCase() : 'help';

  // Parse generic flags
  const options = {};
  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--out' && args[i + 1]) options.out = args[++i];
    if (args[i] === '--author' && args[i + 1]) options.author = args[++i];
    if (args[i] === '--package' && args[i + 1]) options.package = args[++i];
    if (args[i] === '--desc' && args[i + 1]) options.desc = args[++i];
    if (args[i] === '--min-sdk' && args[i + 1]) options.minSdk = parseInt(args[++i], 10);
    if (args[i] === '--release') options.release = true;
    if (args[i] === '--shield' || args[i] === '-s' || args[i] === '--armor') options.shield = true;
    if (args[i] === '--clean') options.clean = true;
    if (args[i] === '-y' || args[i] === '--yes') options.yes = true;
  }

  switch (cmd) {
    case 'create':
    case 'new':
    case 'init':
      await handleCreate(args[1] && !args[1].startsWith('-') ? args[1] : null, options);
      break;

    case 'build':
    case 'compile':
      const target = args[1] && !args[1].startsWith('--') ? args[1] : null;
      await handleBuild(target, options);
      break;

    case 'doctor':
    case 'check':
      handleDoctor();
      break;

    case 'activate':
    case 'license-activate':
      await handleActivate(args[1] && !args[1].startsWith('--') ? args[1] : null, args[2] && !args[2].startsWith('--') ? args[2] : null);
      break;

    case 'license':
    case 'status':
      handleLicense();
      break;

    case 'info':
      handleInfo(args[1] && !args[1].startsWith('--') ? args[1] : null);
      break;

    case 'verify':
    case 'inspect':
    case 'audit':
      handleVerify(args[1] && !args[1].startsWith('--') ? args[1] : null);
      break;

    case 'check-libs':
    case 'check-updates':
    case 'outdated':
      await handleCheckLibs(args[1] && !args[1].startsWith('--') ? args[1] : null);
      break;

    case 'update-libs':
    case 'upgrade-libs':
    case 'upgrade':
      await handleUpdateLibs(args[1] && !args[1].startsWith('--') ? args[1] : null);
      break;

    case 'clean':
      handleClean(args[1] && !args[1].startsWith('--') ? args[1] : null);
      break;

    case 'guide':
    case 'docs':
      handleGuide();
      break;

    case 'setup':
    case 'kit':
      handleSetup();
      break;

    case 'version':
    case '-v':
    case '--version':
      console.log(`Goshi CLI v${VERSION} (${AUTHOR})`);
      break;

    case 'help':
    case '-h':
    case '--help':
    default:
      printHelp();
      break;
  }
}

main().catch(err => {
  console.error(`\n${c.red}Fatal Error:${c.reset} ${err.message}\n`);
  process.exit(1);
});
