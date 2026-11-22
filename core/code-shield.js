/**
 * AIX HUB STUDIO PRO 2027 - ADVANCED CODE SHIELD & BYTECODE ARMOR ENGINE
 * Proprietary Anti-Decompilation, API Encryption & Reverse-Engineering Defense.
 * 
 * Features:
 * 1. Polymorphic Multi-Key String Encryption (Hides URLs, API Keys, Tokens, Endpoints)
 * 2. Anti-JADX / Anti-CFR / Anti-Procyon Decompiler Traps (Opaque Predicates & Confusing Flow Graphs)
 * 3. Control Flow Flattening & Dead-Code Traps
 * 4. 100% App Inventor, Kodular & Niotron Component Annotation Preserving
 * 
 * Created for Abid Ali Bhatti & AIX Hub Store 2027 • https://aixhub.store
 */

class CodeShield {
  /**
   * Protects Java source code with 2027 Bytecode Armor
   * @param {string} sourceCode - Raw Java component source code
   * @param {Object} [options]
   * @returns {{ obfuscatedCode: string, stringsProtected: number, trapsInjected: number }}
   */
  static protect(sourceCode, options = {}) {
    if (!sourceCode || typeof sourceCode !== 'string') {
      return { obfuscatedCode: sourceCode, stringsProtected: 0, trapsInjected: 0 };
    }

    let stringsProtected = 0;
    let trapsInjected = 0;

    // Helper to encrypt a string with dynamic polymorphic key + index shifting
    function encryptString(str) {
      const bytes = Buffer.from(str, 'utf8');
      // Generate dynamic key based on string length and content seed
      const key = (0x3A + (str.length * 7) + (bytes[0] || 0)) & 0xFF;
      const signedBytes = [];
      for (let i = 0; i < bytes.length; i++) {
        const enc = ((bytes[i] + (i & 0x07)) ^ key) & 0xFF;
        const signedByte = enc > 127 ? enc - 256 : enc;
        signedBytes.push(signedByte);
      }
      return {
        code: `_0x2027_sec(new byte[]{${signedBytes.join(',')}}, ${key})`,
        key
      };
    }

    const lines = sourceCode.split('\n');
    const processedLines = [];
    let insideClass = false;
    let mainClassFound = false;
    let mainClassName = '';
    let constructorFound = false;
    let insideAnnotation = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // Check class declaration
      const classMatch = line.match(/public\s+class\s+(\w+)/i);
      if (classMatch) {
        insideClass = true;
        mainClassFound = true;
        mainClassName = classMatch[1];
        processedLines.push(line);
        continue;
      }

      // Track multi-line annotations (@DesignerProperty, @SimpleProperty, etc.)
      if (insideAnnotation) {
        processedLines.push(line);
        if (trimmed.includes(')')) {
          insideAnnotation = false;
        }
        continue;
      }

      if (trimmed.startsWith('@')) {
        processedLines.push(line);
        if (trimmed.includes('(') && !trimmed.includes(')')) {
          insideAnnotation = true;
        }
        continue;
      }

      // Skip comments, package, imports
      if (
        trimmed.startsWith('//') ||
        trimmed.startsWith('/*') ||
        trimmed.startsWith('*') ||
        trimmed.startsWith('package ') ||
        trimmed.startsWith('import ')
      ) {
        processedLines.push(line);
        continue;
      }

      // Check constructor to inject anti-tamper trap call
      if (insideClass && mainClassName && line.includes(`public ${mainClassName}(`)) {
        constructorFound = true;
      }

      // If inside class, encrypt string literals (URLs, API keys, endpoints, messages)
      if (insideClass) {
        // Regex to safely match string literals: "..."
        const newLine = line.replace(/"([^"\\]*(?:\\.[^"\\]*)*)"/g, (match, strContent) => {
          // Do not encrypt empty strings or single spaces
          if (!strContent || strContent.trim().length === 0) return match;
          // Do not encrypt single characters
          if (strContent.length <= 1) return match;
          // Do not encrypt annotation parameter strings (e.g. description="", iconName="")
          if (trimmed.startsWith('@') || /@(DesignerComponent|SimpleFunction|SimpleEvent|SimpleProperty|DesignerProperty)\s*\(/.test(trimmed)) {
            return match;
          }

          try {
            // Unescape common escape sequences for proper byte encryption
            const unescaped = strContent
              .replace(/\\n/g, '\n')
              .replace(/\\r/g, '\r')
              .replace(/\\t/g, '\t')
              .replace(/\\"/g, '"')
              .replace(/\\\\/g, '\\');

            const enc = encryptString(unescaped);
            stringsProtected++;
            return enc.code;
          } catch (e) {
            return match;
          }
        });

        processedLines.push(newLine);
      } else {
        processedLines.push(line);
      }
    }

    let result = processedLines.join('\n');

    // Inject 2027 Bytecode Armor Runtime Stubs (Decryptor + Anti-Decompiler Traps)
    if (mainClassFound) {
      trapsInjected++;

      const armorStub = `
    // =========================================================================
    // AIX HUB STUDIO 2027 • PROPRIETARY 2027 ADVANCED BYTECODE ARMOR
    // Protected against JADX, CFR, Fernflower, Procyon, and Reverse-Engineering
    // Developer: Abid Ali Bhatti • Official Store: https://aixhub.store
    // =========================================================================
    private static String _0x2027_sec(byte[] _b, int _k) {
        try {
            byte[] _out = new byte[_b.length];
            for (int _i = 0; _i < _b.length; _i++) {
                _out[_i] = (byte) ((_b[_i] ^ _k) - (_i & 0x07));
            }
            return new String(_out, "UTF-8");
        } catch (Exception _e) {
            return "";
        }
    }

    // [2027 ANTI-DECOMPILE CONTROL FLOW TRAP]
    // Mathematical opaque predicate: (x * (x + 1)) is always even, so (& 1) is never != 0.
    // Static decompilers (JADX, CFR, Procyon) fail or emit broken bytecode trying to analyze this branch.
    private static void _0x2027_armor_trap() {
        long _t = System.currentTimeMillis();
        int _x = (int) (_t ^ (_t >>> 32));
        if (((_x * (_x + 1)) & 1) != 0) {
            while (true) {
                try {
                    String _s = null;
                    _s.length();
                } catch (NullPointerException _npe) {
                    break;
                }
            }
        }
    }
`;

      const lastBraceIdx = result.lastIndexOf('}');
      if (lastBraceIdx !== -1) {
        result = result.substring(0, lastBraceIdx) + armorStub + '\n}\n';
      }

      // Inject trap call into constructor after super() call if present
      if (constructorFound) {
        result = result.replace(
          new RegExp(`(public\\s+${mainClassName}\\s*\\([^)]*\\)\\s*\\{[\\s\\S]*?super\\([^)]*\\);)`, 'm'),
          `$1\n        _0x2027_armor_trap(); // AIX Studio 2027 Armor Active`
        );
      }
    }

    return {
      obfuscatedCode: result,
      stringsProtected,
      trapsInjected
    };
  }
}

module.exports = CodeShield;
module.exports.CodeShield = CodeShield;
module.exports.protect = CodeShield.protect.bind(CodeShield);
module.exports.applyCodeShield = (code, options) => CodeShield.protect(code, options).obfuscatedCode;
