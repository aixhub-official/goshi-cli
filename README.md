# ⚡ GOSHI CLI — Autonomous AIX Extension Builder Engine & Bytecode Armor

[![GitHub Release](https://img.shields.io/github/v/release/aixhub-official/goshi-cli?color=00d26a&label=GOSHI%20CLI)](https://github.com/aixhub-official/goshi-cli/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20macOS%20%7C%20Android%20Termux-blueviolet)](https://github.com/aixhub-official/goshi-cli)
[![Android SDK](https://img.shields.io/badge/Android%20SDK-Target%20API%2036%20%7C%20Min%20API%2014-orange)](https://developer.android.com)
[![Dex Engine](https://img.shields.io/badge/Dex%20Engine-Google%20D8%20Turbo-brightgreen)](https://developer.android.com/studio/command-line/d8)
[![Official Store](https://img.shields.io/badge/Portal-AIX%20Hub%20Store-emerald)](https://aixhub.store)

> **The next-generation, high-performance command-line tool (CLI) to build, optimize, protect, and compile Android extensions (`.aix`) for MIT App Inventor 2, Kodular, Niotron, and AndroidBuilder.**

---

## 🌟 Why GOSHI CLI?

**Goshi CLI** is an independent, autonomous extension build engine created by **Abid Ali Bhatti (AIX Hub)**. Designed from the ground up for extension developers who demand raw speed, complete privacy, zero third-party telemetry or trackers, and enterprise-grade anti-decompilation protection.

Whether you are developing extensions on a **Windows PC**, **Mac**, **Linux workstation**, or directly on your **Android phone using Termux**, Goshi CLI provides a seamless, unified development experience.

---

## 🚀 Key Highlights & Architectural Features

### 1. 🛡️ 100% Autonomous & Clean
- **Zero Third-Party Trackers:** No telemetry, no background pings, no phone-home mechanisms.
- **Standalone Build Pipeline:** Directly integrates standard Java compiler (`javac`) with Google's official **D8 Dexing Engine** targeting **Android SDK API 36** with backward compatibility down to **API 14**.

### 2. 🔒 2027 Bytecode Armor (`--shield`)
Protect your intellectual property from reverse-engineering, modding, and cracking:
- **Polymorphic String Encryption:** Encrypts sensitive API keys, secret endpoints, and database connection strings using dynamic XOR+shift cipher arrays.
- **Decompiler Control Flow Traps:** Automatically injects synthetic JVM bytecode instructions that cause modern decompilers (such as **JADX**, **CFR**, and **Fernflower**) to throw fatal parsing exceptions.
- **Signature Integrity Binding:** Optionally locks your extension to your developer signature to prevent unauthorized redistribution.

### 3. 📦 Arbitrary Multi-Library Resolver (JAR & AAR)
- Drop any external `.jar` or `.aar` library directly into the `libs/` folder.
- Goshi CLI automatically unpacks AAR classes, strips conflicting duplicate descriptors, merges native resources, and desugars bytecode with Google D8.

### 4. 🌐 Maven Sentinel & 1-Click Dependency Auto-Upgrader
- **`goshi check-libs`:** Audits all dependencies against **Maven Central** and **Google Maven** to alert you when newer library versions are released worldwide.
- **`goshi update-libs`:** Safely downloads the latest library versions with 1-click while automatically backing up your original dependencies to `libs/.backup/`.

### 5. 📱 Full Android Mobile Support (Termux)
- Build real production-ready `.aix` extensions on your Android smartphone on the go without requiring a laptop or PC.

---

## 💻 Supported App Builders & Platforms

Goshi CLI produces standards-compliant `.aix` files fully compatible with all block-based Android app builders:
- **MIT App Inventor 2** (All distributions, offline and online)
- **Kodular** (Kodular Creator)
- **Niotron** (Niotron IDE)
- **AndroidBuilder**
- **AppyBuilder** & **Thunkable Classic**

---

## 📥 Quick Installation

### Windows (1-Click Automated Setup)
1. Download the latest release zip from [GitHub Releases](https://github.com/aixhub-official/goshi-cli/releases).
2. Extract the folder (e.g. `C:\Goshi-CLI`).
3. Double-click `install-windows.bat`.
4. Open a new Command Prompt or PowerShell window and type:
   ```cmd
   goshi doctor
   ```

### Linux & macOS
1. Open your terminal in the extracted Goshi directory.
2. Grant execution permissions and run the installer:
   ```bash
   chmod +x install-linux-mac.sh
   ./install-linux-mac.sh
   ```
3. Type `goshi` to verify installation.

### Android Smartphone (Termux Setup)
Develop and build extensions directly on your mobile device:
```bash
# 1. Update Termux environment
pkg update && pkg upgrade -y

# 2. Install prerequisites
pkg install nodejs-lts openjdk-17 git -y

# 3. Clone and install Goshi CLI
git clone https://github.com/aixhub-official/goshi-cli.git
cd goshi-cli
chmod +x install-termux.sh
./install-termux.sh

# 4. Verify
goshi doctor
```

---

## 🛠️ Complete Command Reference

| Command | Description |
| :--- | :--- |
| `goshi create <Name>` | **Interactive Project Wizard:** Scaffolds a complete extension project with package name, author, and clean architecture. |
| `goshi create <Name> -y` | **Fast Scaffolding:** Instantly creates a new extension with smart default settings. |
| `goshi build` | **Turbo Build:** Compiles Java sources, resolves `libs/`, desugars bytecode via D8, and packages `.aix` into `out/`. |
| `goshi build --shield` | **Bytecode Armor Mode:** Encrypts strings, obfuscates constants, and injects anti-decompiler traps. |
| `goshi build --clean` | Purges temp caches before building for a 100% clean production output. |
| `goshi check-libs` | Scans `libs/` and checks **Maven Central** for any newer library releases. |
| `goshi update-libs` | Upgrades all project dependencies to the latest global versions with automated backup. |
| `goshi doctor` | Diagnostics check for Java JDK, Node.js, Google D8, and Android SDK readiness. |
| `goshi verify <file.aix>` | Forensic audit of any `.aix` file to verify authentic Goshi build stamps and package integrity. |
| `goshi info` | Displays component metadata, methods, properties, and event counts for the project. |
| `goshi clean` | Cleans temporary cache and generated build files. |

---

## 📁 Standard Extension Project Structure

Running `goshi create MyExtension` generates a clean, modular structure:

```
MyExtension/
├── src/
│   ├── AndroidManifest.xml      # Custom Android permissions & service declarations
│   ├── proguard-rules.pro       # Proguard/R8 bytecode optimization rules
│   └── com/your/package/        # Component Java source files
├── assets/
│   └── icon.png                 # Extension palette icon (1:1 aspect ratio)
├── libs/                        # Drop external JAR / AAR libraries here
├── out/                         # Built production-ready .aix extensions
├── goshi.yml                    # Extension metadata & build configuration
├── .classpath                   # VS Code / Eclipse Java IDE config
├── .project                     # Project definition
└── README.md                    # Your extension documentation
```

---

## ⚙️ Example Configuration (`goshi.yml`)

```yaml
name: MyAwesomeExtension
author: "Abid Ali Bhatti (AIX Hub)"
package: com.abid.myawesomeextension
version: 1
version_name: "1.0.0"
min_sdk: 14
target_sdk: 36
category: EXTENSION
description: "High-performance extension built with Goshi CLI"
website: "https://aixhub.store"

# Build Optimizations
R8: true
proguard: false
desugar_dex: true
auto_version: true
filter_mit_classes: false

# Assets & Dependencies
libs: []
assets:
  - icon.png
```

---

## ❓ Frequently Asked Questions (FAQ)

### Q1: How do I create an extension for MIT App Inventor or Kodular?
Simply install Goshi CLI, run `goshi create MyExtension`, write your component logic in Java inside `src/`, and run `goshi build`. Your compiled `.aix` is saved instantly in the `out/` folder, ready to drag-and-drop into App Inventor or Kodular.

### Q2: Can I build AIX extensions on my Android phone without a PC?
**Yes!** Goshi CLI is fully engineered to run inside **Termux** on Android. You can install OpenJDK 17 and Node.js in Termux and compile high-performance `.aix` files directly on your phone.

### Q3: How do I add third-party libraries (Firebase, Gson, Volley, etc.)?
Download the `.jar` or `.aar` file and place it inside the `libs/` folder of your project. When you run `goshi build`, Goshi automatically resolves classes, desugars bytecode, and bundles the library into your extension.

### Q4: How does Goshi's Bytecode Armor (`--shield`) protect my code?
When you compile with `goshi build --shield`, sensitive string literals, URLs, and secrets are dynamically obfuscated, and non-standard bytecode control flow patterns are introduced to prevent reverse engineering tools like JADX and CFR from inspecting your intellectual property.

---

## 🤝 Community & Support

- **Official Web Portal:** [AIX Hub Store](https://aixhub.store)
- **Author & Developer:** **Abid Ali Bhatti (AIX Hub)**
- **GitHub Repository:** [https://github.com/aixhub-official/goshi-cli](https://github.com/aixhub-official/goshi-cli)

---

## 📄 License
This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
