/**
 * AIX HUB STUDIO Pro 2027 - Visual Block Engine
 * Generates authentic App Inventor / Kodular / Niotron block graphics (PNG/SVG)
 * and exports organized category folders (Method, Event, Getter, Setter) into ZIP archives.
 */

const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

class BlockRenderer {
  constructor() {
    this.colors = {
      method: '#7b52ab',       // App Inventor Purple
      event: '#b0882e',        // App Inventor Amber Gold
      property: '#25663e',     // App Inventor Green
      paramTag: '#e07a5f',     // Event param capsule
      pillBg: '#dcd6e8',       // Component dropdown capsule
      pillText: '#1e1b2e',
      textColor: '#ffffff'
    };
  }

  /**
   * Find pre-rendered PNG block image if it exists on disk
   */
  findPreRenderedImage(projectName, componentName, category, itemName) {
    if (!projectName) return null;

    const baseDirs = [
      path.join(__dirname, '..', 'projects', projectName, 'out', 'blocks', 'appinventor', componentName),
      path.join(__dirname, '..', 'projects', projectName, 'out', 'blocks', 'kodular', componentName),
      path.join(__dirname, '..', 'projects', projectName, 'out', 'blocks', 'niotron', componentName),
      path.join(__dirname, '..', projectName, 'out', 'blocks', 'appinventor', componentName)
    ];

    const categoryMap = {
      methods: 'Method',
      method: 'Method',
      events: 'Event',
      event: 'Event',
      properties: 'Getter',
      getter: 'Getter',
      setter: 'Setter'
    };

    const catFolder = categoryMap[category.toLowerCase()] || category;

    for (const bDir of baseDirs) {
      if (fs.existsSync(bDir)) {
        // Direct category match
        const directFile = path.join(bDir, catFolder, `${itemName}.png`);
        if (fs.existsSync(directFile)) return directFile;

        // Check Setter if property
        if (category.toLowerCase() === 'properties') {
          const setterFile = path.join(bDir, 'Setter', `${itemName}.png`);
          if (fs.existsSync(setterFile)) return setterFile;
        }
      }
    }

    return null;
  }

  /**
   * Generate authentic App Inventor SVG graphic for a Method block
   */
  generateMethodSvg(className, method) {
    const params = method.params || [];
    const compLabel = `${className}1`;
    const methodName = `.${method.name}`;

    // Dimensions calculation
    const baseWidth = Math.max(260, 110 + (compLabel.length * 9) + (methodName.length * 10));
    const paramHeight = params.length > 0 ? (params.length * 28) : 0;
    const height = Math.max(48, 36 + paramHeight);
    const width = Math.max(baseWidth, ...params.map(p => 130 + p.name.length * 9));

    // Right side parameter sockets
    let paramRowsHtml = '';
    let currY = 32;

    params.forEach(p => {
      const pName = p.name;
      const textX = width - 24;
      paramRowsHtml += `
        <text x="${textX}" y="${currY + 16}" fill="#ffffff" font-size="13" font-family="Segoe UI, Roboto, sans-serif" font-weight="600" text-anchor="end">${escapeXml(pName)}</text>
        <path d="M ${width},${currY + 6} C ${width - 8},${currY + 6} ${width - 8},${currY + 20} ${width},${currY + 20}" fill="#2e1a47" stroke="#60388c" stroke-width="1.5" />
      `;
      currY += 28;
    });

    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width + 10} ${height + 10}" width="${width + 10}" height="${height + 10}">
  <defs>
    <filter id="blockShadow" x="-5%" y="-5%" width="115%" height="115%">
      <feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.45" />
    </filter>
  </defs>

  <g filter="url(#blockShadow)">
    <!-- Block Body with App Inventor Puzzle Notches -->
    <path d="
      M 0,6 
      C 0,2 2,0 6,0 
      L 14,0 
      L 18,4 
      L 26,4 
      L 30,0 
      L ${width - 6},0 
      C ${width - 2},0 ${width},2 ${width},6 
      L ${width},${height - 6} 
      C ${width},${height - 2} ${width - 2},${height} ${width - 6},${height} 
      L 30,${height} 
      L 26,${height + 4} 
      L 18,${height + 4} 
      L 14,${height} 
      L 6,${height} 
      C 2,${height} 0,${height - 2} 0,${height - 6} 
      Z
    " fill="${this.colors.method}" stroke="#5e388c" stroke-width="1.5" />

    <!-- Left Header 'call' -->
    <text x="12" y="22" fill="#ffffff" font-size="13" font-family="Segoe UI, Roboto, sans-serif" font-weight="600">call</text>

    <!-- Component Pill Dropdown -->
    <rect x="42" y="7" width="${compLabel.length * 9 + 26}" height="22" rx="4" fill="${this.colors.pillBg}" stroke="#5e388c" stroke-width="1" />
    <text x="50" y="22" fill="${this.colors.pillText}" font-size="12" font-family="Segoe UI, Roboto, sans-serif" font-weight="700">${escapeXml(compLabel)}</text>
    <polygon points="${42 + compLabel.length * 9 + 14},16 ${42 + compLabel.length * 9 + 20},16 ${42 + compLabel.length * 9 + 17},21" fill="#555" />

    <!-- Method Name -->
    <text x="${74 + compLabel.length * 9}" y="22" fill="#ffffff" font-size="14" font-family="Segoe UI, Roboto, sans-serif" font-weight="800">${escapeXml(methodName)}</text>

    <!-- Parameter Sockets -->
    ${paramRowsHtml}
  </g>
</svg>
    `.trim();

    return svg;
  }

  /**
   * Generate authentic App Inventor SVG graphic for an Event block
   */
  generateEventSvg(className, event) {
    const params = event.params || [];
    const compLabel = `${className}1`;
    const eventName = `.${event.name}`;

    const paramPillsWidth = params.reduce((acc, p) => acc + (p.name.length * 9 + 22), 0);
    const headerWidth = Math.max(280, 140 + compLabel.length * 9 + eventName.length * 10);
    const width = Math.max(headerWidth, 30 + paramPillsWidth);
    const height = 75;

    // Parameter pills inside event block
    let paramPillsHtml = '';
    let pillX = 22;
    params.forEach(p => {
      const pWidth = p.name.length * 9 + 18;
      paramPillsHtml += `
        <rect x="${pillX}" y="36" width="${pWidth}" height="20" rx="4" fill="${this.colors.paramTag}" stroke="#9c3d26" stroke-width="1" />
        <text x="${pillX + 9}" y="50" fill="#1e100c" font-size="11" font-family="Segoe UI, Roboto, sans-serif" font-weight="700">${escapeXml(p.name)}</text>
      `;
      pillX += pWidth + 8;
    });

    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width + 10} ${height + 10}" width="${width + 10}" height="${height + 10}">
  <defs>
    <filter id="eventShadow" x="-5%" y="-5%" width="115%" height="115%">
      <feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.45" />
    </filter>
  </defs>

  <g filter="url(#eventShadow)">
    <!-- Event C-Shape Body -->
    <path d="
      M 0,6 
      C 0,2 2,0 6,0 
      L 14,0 
      L 18,4 
      L 26,4 
      L 30,0 
      L ${width - 6},0 
      C ${width - 2},0 ${width},2 ${width},6 
      L ${width},60 
      L 45,60 
      L 41,64 
      L 33,64 
      L 29,60 
      L 18,60 
      C 14,60 12,62 12,66 
      L 12,${height - 6} 
      C 12,${height - 2} 10,${height} 6,${height} 
      L 0,${height} 
      Z
    " fill="${this.colors.event}" stroke="#8f6b21" stroke-width="1.5" />

    <!-- Header 'when' -->
    <text x="12" y="22" fill="#ffffff" font-size="13" font-family="Segoe UI, Roboto, sans-serif" font-weight="600">when</text>

    <!-- Component Pill Dropdown -->
    <rect x="52" y="7" width="${compLabel.length * 9 + 26}" height="22" rx="4" fill="#eed9a8}" stroke="#8f6b21" stroke-width="1" />
    <text x="60" y="22" fill="#2d220b" font-size="12" font-family="Segoe UI, Roboto, sans-serif" font-weight="700">${escapeXml(compLabel)}</text>
    <polygon points="${52 + compLabel.length * 9 + 14},16 ${52 + compLabel.length * 9 + 20},16 ${52 + compLabel.length * 9 + 17},21" fill="#444" />

    <!-- Event Name -->
    <text x="${84 + compLabel.length * 9}" y="22" fill="#ffffff" font-size="14" font-family="Segoe UI, Roboto, sans-serif" font-weight="800">${escapeXml(eventName)}</text>

    <!-- Parameter Capsules -->
    ${paramPillsHtml}

    <!-- 'do' slot label -->
    <text x="16" y="${height - 2}" fill="#ffffff" font-size="12" font-family="Segoe UI, Roboto, sans-serif" font-weight="600">do</text>
  </g>
</svg>
    `.trim();

    return svg;
  }

  /**
   * Generate authentic App Inventor SVG graphic for Property (Getter / Setter)
   */
  generatePropertySvg(className, propName, isSetter = false) {
    const compLabel = `${className}1`;
    const label = propName;
    const width = Math.max(210, 110 + compLabel.length * 8 + label.length * 9);
    const height = 30;

    let textContent = '';
    if (isSetter) {
      textContent = `
        <text x="12" y="20" fill="#ffffff" font-size="12" font-family="Segoe UI, Roboto, sans-serif" font-weight="600">set</text>
        <rect x="36" y="4" width="${compLabel.length * 8 + 22}" height="21" rx="4" fill="#a3cfb5" stroke="#1d4e30" stroke-width="1" />
        <text x="43" y="19" fill="#0d2817" font-size="11" font-family="Segoe UI, Roboto, sans-serif" font-weight="700">${escapeXml(compLabel)}</text>
        <polygon points="${36 + compLabel.length * 8 + 12},13 ${36 + compLabel.length * 8 + 18},13 ${36 + compLabel.length * 8 + 15},18" fill="#333" />
        
        <text x="${65 + compLabel.length * 8}" y="19" fill="#ffffff" font-size="12" font-family="Segoe UI, Roboto, sans-serif" font-weight="800">.${escapeXml(label)}</text>
        <text x="${width - 32}" y="19" fill="#ffffff" font-size="12" font-family="Segoe UI, Roboto, sans-serif" font-weight="600">to</text>
        <!-- Right socket -->
        <path d="M ${width},8 C ${width - 6},8 ${width - 6},20 ${width},20" fill="#0e2e1a" stroke="#1d4e30" stroke-width="1.5" />
      `;
    } else {
      textContent = `
        <!-- Left puzzle tab -->
        <path d="M 0,9 C 6,9 6,21 0,21" fill="${this.colors.property}" stroke="#1d4e30" stroke-width="1.5" />
        <rect x="12" y="4" width="${compLabel.length * 8 + 22}" height="21" rx="4" fill="#a3cfb5" stroke="#1d4e30" stroke-width="1" />
        <text x="19" y="19" fill="#0d2817" font-size="11" font-family="Segoe UI, Roboto, sans-serif" font-weight="700">${escapeXml(compLabel)}</text>
        <polygon points="${12 + compLabel.length * 8 + 12},13 ${12 + compLabel.length * 8 + 18},13 ${12 + compLabel.length * 8 + 15},18" fill="#333" />

        <rect x="${40 + compLabel.length * 8}" y="4" width="${label.length * 8 + 22}" height="21" rx="4" fill="#a3cfb5" stroke="#1d4e30" stroke-width="1" />
        <text x="${48 + compLabel.length * 8}" y="19" fill="#0d2817" font-size="11" font-family="Segoe UI, Roboto, sans-serif" font-weight="700">${escapeXml(label)}</text>
        <polygon points="${40 + compLabel.length * 8 + label.length * 8 + 12},13 ${40 + compLabel.length * 8 + label.length * 8 + 18},13 ${40 + compLabel.length * 8 + label.length * 8 + 15},18" fill="#333" />
      `;
    }

    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width + 10} ${height + 6}" width="${width + 10}" height="${height + 6}">
  <defs>
    <filter id="propShadow" x="-5%" y="-5%" width="115%" height="115%">
      <feDropShadow dx="1" dy="1.5" stdDeviation="1.5" flood-color="#000000" flood-opacity="0.4" />
    </filter>
  </defs>
  <g filter="url(#propShadow)">
    <rect x="0" y="0" width="${width}" height="${height}" rx="5" fill="${this.colors.property}" stroke="#1d4e30" stroke-width="1.5" />
    ${textContent}
  </g>
</svg>
    `.trim();

    return svg;
  }

  /**
   * Save All Blocks into organized folders & package into ZIP
   */
  exportAllBlocks(projectName, className, parsedData) {
    const compName = className || (parsedData && parsedData.name) || 'Extension';
    const targetBaseDir = path.join(__dirname, '..', 'out', 'blocks', compName);

    const methodDir = path.join(targetBaseDir, 'Method');
    const eventDir = path.join(targetBaseDir, 'Event');
    const getterDir = path.join(targetBaseDir, 'Getter');
    const setterDir = path.join(targetBaseDir, 'Setter');

    fs.mkdirSync(methodDir, { recursive: true });
    fs.mkdirSync(eventDir, { recursive: true });
    fs.mkdirSync(getterDir, { recursive: true });
    fs.mkdirSync(setterDir, { recursive: true });

    let savedCount = 0;

    // 1. Check if pre-rendered PNGs exist in projects/<name>/out/blocks/
    const preExistingDir = path.join(__dirname, '..', 'projects', projectName, 'out', 'blocks', 'appinventor', compName);
    const hasPreExisting = fs.existsSync(preExistingDir);

    if (hasPreExisting) {
      const copyIfExists = (srcCat, destDir) => {
        const sDir = path.join(preExistingDir, srcCat);
        if (fs.existsSync(sDir)) {
          const files = fs.readdirSync(sDir).filter(f => f.endsWith('.png'));
          for (const f of files) {
            fs.copyFileSync(path.join(sDir, f), path.join(destDir, f));
            savedCount++;
          }
        }
      };

      copyIfExists('Method', methodDir);
      copyIfExists('Event', eventDir);
      copyIfExists('Getter', getterDir);
      copyIfExists('Setter', setterDir);
    }

    // 2. Methods
    const methods = parsedData.methods || [];
    for (const m of methods) {
      const destPng = path.join(methodDir, `${m.name}.png`);
      const destSvg = path.join(methodDir, `${m.name}.svg`);
      if (!fs.existsSync(destPng)) {
        const svgContent = this.generateMethodSvg(compName, m);
        fs.writeFileSync(destSvg, svgContent, 'utf8');
        savedCount++;
      }
    }

    // 3. Events
    const events = parsedData.events || [];
    for (const e of events) {
      const destPng = path.join(eventDir, `${e.name}.png`);
      const destSvg = path.join(eventDir, `${e.name}.svg`);
      if (!fs.existsSync(destPng)) {
        const svgContent = this.generateEventSvg(compName, e);
        fs.writeFileSync(destSvg, svgContent, 'utf8');
        savedCount++;
      }
    }

    // 4. Properties (Getters and Setters)
    const props = [...(parsedData.properties || []), ...(parsedData.blockProperties || [])];
    const uniqueProps = Array.from(new Set(props.map(p => p.name)));

    for (const pName of uniqueProps) {
      // Getter
      const getPng = path.join(getterDir, `${pName}.png`);
      const getSvg = path.join(getterDir, `${pName}.svg`);
      if (!fs.existsSync(getPng)) {
        fs.writeFileSync(getSvg, this.generatePropertySvg(compName, pName, false), 'utf8');
        savedCount++;
      }

      // Setter
      const setPng = path.join(setterDir, `${pName}.png`);
      const setSvg = path.join(setterDir, `${pName}.svg`);
      if (!fs.existsSync(setPng)) {
        fs.writeFileSync(setSvg, this.generatePropertySvg(compName, pName, true), 'utf8');
        savedCount++;
      }
    }

    // 5. Create ZIP Archive
    const zip = new AdmZip();
    zip.addLocalFolder(targetBaseDir, compName);
    const zipOutDir = path.join(__dirname, '..', 'out');
    fs.mkdirSync(zipOutDir, { recursive: true });

    const zipFileName = `${compName}_Blocks.zip`;
    const zipFilePath = path.join(zipOutDir, zipFileName);
    zip.writeZip(zipFilePath);

    return {
      success: true,
      componentName: compName,
      totalSaved: savedCount,
      folderPath: path.relative(path.join(__dirname, '..'), targetBaseDir).replace(/\\/g, '/'),
      zipFileName: zipFileName,
      zipFilePath: zipFilePath
    };
  }
}

function escapeXml(unsafe) {
  return String(unsafe || '').replace(/[<>&'"]/g, c => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
    }
  });
}

module.exports = new BlockRenderer();
