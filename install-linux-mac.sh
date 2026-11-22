#!/usr/bin/env bash
# ========================================================
# GOSHI CLI - 1-Click Installer for Linux, macOS & Termux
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
echo -e "${GREEN}⚡ Next-Gen Autonomous AIX Builder Engine [v1.0.0]${NC}"
echo -e "${YELLOW}Created by Abid Ali Bhatti (AIX Hub) • https://aixhub.store${NC}\n"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Android Termux Environment Check
if [ -n "$PREFIX" ] && [ -d "$PREFIX/bin" ]; then
    if [ -f "$SCRIPT_DIR/install-termux.sh" ]; then
        bash "$SCRIPT_DIR/install-termux.sh"
        exit 0
    fi
fi

BIN_PATH="$SCRIPT_DIR/bin/goshi"
chmod -R 755 "$SCRIPT_DIR/bin" 2>/dev/null || true
chmod +x "$BIN_PATH" 2>/dev/null || true
chmod +x "$SCRIPT_DIR/bin/goshi.js" 2>/dev/null || true

# Determine target launcher destination
if [ -w "/usr/local/bin" ]; then
    TARGET_BIN="/usr/local/bin/goshi"
    cat << EOF > "$TARGET_BIN"
#!/usr/bin/env sh
exec node "$SCRIPT_DIR/bin/goshi.js" "\$@"
EOF
    chmod 755 "$TARGET_BIN"
else
    mkdir -p "$HOME/.local/bin"
    TARGET_BIN="$HOME/.local/bin/goshi"
    cat << EOF > "$TARGET_BIN"
#!/usr/bin/env sh
exec node "$SCRIPT_DIR/bin/goshi.js" "\$@"
EOF
    chmod 755 "$TARGET_BIN"
    if [[ ":$PATH:" != *":$HOME/.local/bin:"* ]]; then
        echo 'export PATH="$HOME/.local/bin:$PATH"' >> "$HOME/.bashrc"
        echo 'export PATH="$HOME/.local/bin:$PATH"' >> "$HOME/.zshrc" 2>/dev/null || true
    fi
fi

echo -e "${GREEN}✅ Goshi CLI launcher installed to:${NC} $TARGET_BIN"
echo -e "\n${YELLOW}Testing Goshi CLI...${NC}"
"$TARGET_BIN" version || node "$SCRIPT_DIR/bin/goshi.js" version

echo -e "\n${GREEN}=========================================================================${NC}"
echo -e "${GREEN}🎉 CONGRATULATIONS! GOSHI CLI IS INSTALLED SUCCESSFULLY!${NC}"
echo -e "${GREEN}=========================================================================${NC}"
echo -e "You can now run from any directory:"
echo -e "  ${CYAN}goshi create MyExtension${NC}"
echo -e "  ${CYAN}cd MyExtension && goshi build${NC}"
echo -e "  ${CYAN}goshi doctor${NC}\n"
