#!/data/data/com.termux/files/usr/bin/bash
# ========================================================
# GOSHI CLI - Dedicated Android Termux Auto-Installer
# AIX Hub Store 2027 • https://aixhub.store
# Developer: Abid Ali Bhatti (AIX Hub)
# ========================================================

set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${CYAN}"
echo "   ______ ____  _____ __  __ ____   ________    ____"
echo "  / ____// __ \/ ___// / / //  _/  / ____/ /   /  _/"
echo " / / __ / / / /\__ \/ /_/ / / /   / /   / /    / /  "
echo "/ /_/ // /_/ /___/ / __  /_/ /   / /___/ /____/ /   "
echo "\____/ \____//____/_/ /_//___/   \____/_____/___/   "
echo -e "${NC}"
echo -e "${GREEN}⚡ Next-Gen Autonomous AIX Builder Engine [Termux Edition]${NC}"
echo -e "${YELLOW}AIX Hub Store • https://aixhub.store${NC}\n"

# 1. 🛡️ Storage Permission Check:
# If user unpacked in /sdcard or /storage/emulated/0, Android strictly forbids execution (noexec).
# We automatically move Goshi CLI to Termux private home (~/goshi) where execution is 100% permitted.
CURRENT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [[ "$CURRENT_DIR" == *"/storage/"* ]] || [[ "$CURRENT_DIR" == *"/sdcard"* ]]; then
    echo -e "${YELLOW}⚠️ Notice: Current folder is located in Android shared storage (${CURRENT_DIR}).${NC}"
    echo -e "${CYAN}📦 Automatically moving Goshi CLI to Termux private storage (~/goshi) to bypass Android permission restriction...${NC}"
    mkdir -p "$HOME/goshi"
    cp -r "$CURRENT_DIR"/* "$HOME/goshi/" 2>/dev/null || cp -r "$CURRENT_DIR"/. "$HOME/goshi/" 2>/dev/null || true
    CURRENT_DIR="$HOME/goshi"
    cd "$CURRENT_DIR"
    echo -e "${GREEN}✅ Moved to:${NC} $CURRENT_DIR"
fi

# 2. 🔍 Check Prerequisites (Node.js & OpenJDK 17)
echo -e "\n${CYAN}🔍 Checking Termux environment & dependencies...${NC}"

# Check if node exists AND can actually execute (checks for missing shared libs like libicu)
if ! node -v >/dev/null 2>&1; then
    echo -e "${YELLOW}📦 Node.js not detected or has missing libraries. Repairing Node.js & shared libraries...${NC}"
    pkg update -y || true
    pkg upgrade -y || true
    pkg install libicu nodejs-lts -y || pkg install nodejs -y
fi

if ! java -version >/dev/null 2>&1; then
    echo -e "${YELLOW}📦 Java JDK not detected. Installing openjdk-17...${NC}"
    pkg install openjdk-17 -y
fi

# 3. 🔑 Grant execution permissions
chmod -R 755 "$CURRENT_DIR/bin" 2>/dev/null || true
chmod +x "$CURRENT_DIR/bin/goshi" 2>/dev/null || true
chmod +x "$CURRENT_DIR/bin/goshi.js" 2>/dev/null || true

# 4. 🚀 Create Direct Robust Launcher in $PREFIX/bin/goshi
PREFIX_DIR="${PREFIX:-/data/data/com.termux/files/usr}"
TARGET_BIN="$PREFIX_DIR/bin/goshi"
mkdir -p "$PREFIX_DIR/bin"

cat << EOF > "$TARGET_BIN"
#!/data/data/com.termux/files/usr/bin/sh
# GOSHI CLI Launcher for Android Termux
exec node "$CURRENT_DIR/bin/goshi.js" "\$@"
EOF

chmod 755 "$TARGET_BIN"

echo -e "\n${GREEN}✅ Goshi CLI global launcher created successfully at:${NC} $TARGET_BIN"

# 5. 🧪 Verify installation
echo -e "\n${YELLOW}Testing Goshi CLI...${NC}"
"$TARGET_BIN" version || node "$CURRENT_DIR/bin/goshi.js" version

echo -e "\n${GREEN}=========================================================================${NC}"
echo -e "${GREEN}🎉 CONGRATULATIONS! GOSHI CLI IS INSTALLED ON ANDROID TERMUX!${NC}"
echo -e "${GREEN}=========================================================================${NC}"
echo -e "You can now run from ANY folder in Termux:"
echo -e "  ${CYAN}goshi create MyExtension${NC}"
echo -e "  ${CYAN}cd MyExtension && goshi build${NC}"
echo -e "  ${CYAN}goshi doctor${NC}\n"
