# ⚡ GOSHI CLI (v1.0.0)
### Next-Gen Autonomous AIX Extension Builder Engine & 2027 Bytecode Armor
**Official Platform:** [AIX Hub Store](https://aixhub.store)  
**Author / Developer:** Abid Ali Bhatti (AIX Hub)  

---

## 🚀 Overview
**Goshi CLI** is a proprietary, standalone, high-performance command-line tool designed for developers building Android extensions (`.aix`) for **MIT App Inventor 2**, **Kodular**, and **Niotron**.

### 🌟 Key Highlights
- **100% Autonomous & Clean:** Zero third-party trackers, zero external bloatware.
- **Built-in 2027 Bytecode Armor:** Polymorphic byte-encryption for sensitive URLs/APIs and anti-decompilation control flow traps that break JADX, CFR, and Fernflower.
- **Instant Interactive Creator:** Create new standard signature extension projects with interactive prompts.
- **Arbitrary Library Linking:** Drop any `.jar` or `.aar` into the `libs/` folder and Goshi automatically extracts, desugars, and packages them into your `.aix`.
- **Google D8 Turbo Dexing:** Integrated multi-threaded D8 engine targeting Android SDK API 36 with API 14 backwards compatibility.

---

## 📦 Installation

### Windows (1-Click):
1. Extract this zip archive to any folder (e.g. `C:\Goshi-CLI`).
2. Double-click `install-windows.bat`.
3. Open a fresh Command Prompt or PowerShell, and type `goshi`.

### Linux / macOS / Termux:
1. Open terminal in this extracted folder.
2. Run:
   ```bash
   chmod +x install-linux-mac.sh
   ./install-linux-mac.sh
   ```
3. Type `goshi` to start.

---

## 🛠️ Command Usage

### 1. Create a New Extension Project
```bash
# Interactive project generator (asks Package, Author, Language)
goshi create MyAwesomeExtension
```

### 2. Build Extension (`.aix`)
```bash
cd MyAwesomeExtension
goshi build
```
The compiled extension will be saved in `out/` (e.g., `out/com.example.myawesomeextension.aix`).

### 3. Build with 2027 Bytecode Armor (Anti-Decompile Protection)
```bash
goshi build --shield
```
Protects sensitive string literals, hides API endpoints, and injects decompiler traps.

### 4. Check Environment Health
```bash
goshi doctor
```
Verifies Java JDK, Google D8 engine, and Android platform readiness.

### 5. Verify & Authenticate Extension (`.aix`)
```bash
goshi verify out/MyExtension.aix
```
Audits any `.aix` package to confirm whether it was compiled using the official Goshi CLI engine with AIX Hub Store license signature. Displays authentic engine stamp, build timestamp, and license status.

---

## 📁 Project Directory Structure
When you run `goshi create`, it generates a standard clean extension architecture:
```
MyExtension/
├── src/
│   ├── AndroidManifest.xml      # Custom permissions & application tags
│   ├── proguard-rules.pro       # Repackaging & obfuscation rules
│   └── com/your/pkg/            # Java component source files
├── assets/
│   └── icon.png                 # Extension palette icon
├── libs/                        # Drop external JAR or AAR dependencies here
├── out/                         # Built production .aix packages
├── .vscode/                     # VS Code Java IDE settings
├── .idea/                       # IntelliJ IDEA settings
├── .classpath                   # Eclipse & VS Code Java classpath
├── .project                     # Eclipse project definition
├── .gitignore                   # Standard ignore file
├── goshi.yml                    # Proprietary project configuration
└── README.md                    # Project documentation
```

---

## 📋 System Requirements
- **Node.js:** v16.0.0 or higher
- **Java:** JDK 11, 17, or 21 (OpenJDK / Oracle JDK)

---

## 🌐 Official Links & Support
- **Store & Marketplace:** [https://aixhub.store](https://aixhub.store)
- **Developer:** Abid Ali Bhatti (AIX Hub)
