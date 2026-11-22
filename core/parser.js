/**
 * AIX Studio Pro 2027 - Advanced Java Annotation Parser
 * Extracts @DesignerComponent, @SimpleFunction, @SimpleProperty, @DesignerProperty, @SimpleEvent,
 * @UsesPermissions, and @UsesLibraries into authentic App Inventor / Kodular / Niotron components.json format.
 */

function parseJavaSource(sourceCode, options = {}) {
  const cleanCode = stripComments(sourceCode);

  // 1. Package Name
  const pkgMatch = cleanCode.match(/package\s+([\w\.]+)\s*;/);
  const packageName = pkgMatch ? pkgMatch[1].trim() : 'com.studio.extension';

  // 2. Class Name
  const classMatch = cleanCode.match(/public\s+(?:final\s+|abstract\s+)?class\s+(\w+)/);
  const className = classMatch ? classMatch[1].trim() : 'MyExtension';
  const fullType = `${packageName}.${className}`;

  // 3. @DesignerComponent
  const designerComp = parseDesignerComponent(cleanCode, className);

  // 4. Permissions, Libraries, Activities, Services, Queries, BroadcastReceivers
  const permissions = parsePermissions(cleanCode);
  const declaredLibraries = parseLibraries(cleanCode);
  const declaredActivities = parseActivities(cleanCode);
  const declaredServices = parseServices(cleanCode);
  const declaredQueries = parseQueries(cleanCode);
  const declaredReceivers = parseBroadcastReceivers(cleanCode);

  // Fast regex pattern for intermediate annotations (never crosses statement boundaries)
  const anyAnnoPattern = '(?:@[^;{}]*?\\s+)*';

  // 5. Methods (@SimpleFunction)
  const methods = [];
  const sfRegex = new RegExp(`@(?:[\\w\\.]+\\.)?SimpleFunction\\s*(?:\\(((?:[^"'\\\\]|"[^"\\\\]*(?:\\\\.[^"\\\\]*)*"|'[^'\\\\]*(?:\\\\.[^'\\\\]*)*')*?)\\))?\\s*${anyAnnoPattern}public\\s+(?:final\\s+|synchronized\\s+)*([\\w<>\\[\\],\\s]+?)\\s+(\\w+)\\s*\\((([\\s\\S]*?))\\)`, 'g');
  let sfMatch;
  while ((sfMatch = sfRegex.exec(cleanCode)) !== null) {
    const annoArgs = sfMatch[1] || '';
    const returnTypeRaw = sfMatch[2].trim();
    const methodName = sfMatch[3].trim();
    const paramsRaw = sfMatch[4].trim();

    if (methodName === className) continue; // Skip constructor

    const desc = parseConcatenatedString(annoArgs, 'description') || `Invokes ${methodName}`;
    const isDeprecated = annoArgs.includes('deprecated = true') ? 'true' : 'false';
    const params = parseParams(paramsRaw);
    const returnType = javaTypeToYailType(returnTypeRaw);

    const methodObj = {
      name: methodName,
      description: desc,
      deprecated: isDeprecated,
      params: params
    };
    if (returnType) methodObj.returnType = returnType;
    methods.push(methodObj);
  }

  // 6. Events (@SimpleEvent)
  const events = [];
  const seRegex = new RegExp(`@(?:[\\w\\.]+\\.)?SimpleEvent\\s*(?:\\(((?:[^"'\\\\]|"[^"\\\\]*(?:\\\\.[^"\\\\]*)*"|'[^'\\\\]*(?:\\\\.[^'\\\\]*)*')*?)\\))?\\s*${anyAnnoPattern}public\\s+void\\s+(\\w+)\\s*\\((([\\s\\S]*?))\\)`, 'g');
  let seMatch;
  while ((seMatch = seRegex.exec(cleanCode)) !== null) {
    const annoArgs = seMatch[1] || '';
    const eventName = seMatch[2].trim();
    const paramsRaw = seMatch[3].trim();

    const desc = parseConcatenatedString(annoArgs, 'description') || `Event raised when ${eventName}`;
    const isDeprecated = annoArgs.includes('deprecated = true') ? 'true' : 'false';
    const params = parseParams(paramsRaw);

    events.push({
      name: eventName,
      description: desc,
      deprecated: isDeprecated,
      params: params
    });
  }

  // 7. Properties (@DesignerProperty & @SimpleProperty)
  const designerPropsMap = new Map();
  const blockPropsMap = new Map();

  // 7a. @DesignerProperty (Populates App Inventor Designer properties array)
  const dpRegex = new RegExp(`@(?:[\\w\\.]+\\.)?DesignerProperty\\s*\\(((?:[^"'\\\\]|"[^"\\\\]*(?:\\\\.[^"\\\\]*)*"|'[^'\\\\]*(?:\\\\.[^'\\\\]*)*')*?)\\)\\s*${anyAnnoPattern}public\\s+void\\s+(\\w+)\\s*\\((([\\s\\S]*?))\\)`, 'g');
  let dpMatch;
  while ((dpMatch = dpRegex.exec(cleanCode)) !== null) {
    const args = dpMatch[1];
    const methodName = dpMatch[2].trim();
    const paramsRaw = dpMatch[3].trim();

    const editorTypeMatch = args.match(/editorType\s*=\s*(?:PropertyTypeConstants\.)?["']?(\w+)["']?/);
    const editorType = normalizeEditorType(editorTypeMatch ? editorTypeMatch[1] : 'string');

    const defaultValMatch = args.match(/defaultValue\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s,\)]+))/);
    const defaultValue = normalizeDefaultValue(defaultValMatch ? (defaultValMatch[1] || defaultValMatch[2] || defaultValMatch[3]) : '');

    const editorArgs = parseEditorArgs(args);
    let finalEditorArgs = editorArgs;
    if (editorType === 'choices' && (!finalEditorArgs || finalEditorArgs.length === 0)) {
      finalEditorArgs = defaultValue ? [defaultValue] : ['DEFAULT'];
    }

    designerPropsMap.set(methodName, {
      defaultValue: defaultValue,
      alwaysSend: 'false',
      name: methodName,
      editorArgs: finalEditorArgs,
      editorType: editorType
    });

    const params = parseParams(paramsRaw);
    const propType = params.length > 0 ? params[0].type : 'text';

    if (!blockPropsMap.has(methodName)) {
      blockPropsMap.set(methodName, {
        rw: 'write-only',
        deprecated: 'false',
        name: methodName,
        description: '',
        type: propType
      });
    }
  }

  // 7b. @SimpleProperty (Populates Blocks Editor properties array)
  const spRegex = new RegExp(`@(?:[\\w\\.]+\\.)?SimpleProperty\\s*(?:\\(((?:[^"'\\\\]|"[^"\\\\]*(?:\\\\.[^"\\\\]*)*"|'[^'\\\\]*(?:\\\\.[^'\\\\]*)*')*?)\\))?\\s*${anyAnnoPattern}public\\s+(?:final\\s+|synchronized\\s+)*([\\w<>\\[\\],\\s]+?)\\s+(\\w+)\\s*\\((([\\s\\S]*?))\\)`, 'g');
  let spMatch;
  while ((spMatch = spRegex.exec(cleanCode)) !== null) {
    const args = spMatch[1] || '';
    const returnTypeRaw = spMatch[2].trim();
    const methodName = spMatch[3].trim();
    const paramsRaw = spMatch[4].trim();

    const desc = parseConcatenatedString(args, 'description') || '';
    const isDeprecated = args.includes('deprecated = true') ? 'true' : 'false';
    const isSetter = returnTypeRaw === 'void';
    const params = parseParams(paramsRaw);
    const propType = isSetter && params.length > 0 ? params[0].type : (javaTypeToYailType(returnTypeRaw) || 'text');

    if (!blockPropsMap.has(methodName)) {
      blockPropsMap.set(methodName, {
        rw: isSetter ? 'write-only' : 'read-only',
        deprecated: isDeprecated,
        name: methodName,
        description: desc,
        type: propType
      });
    } else {
      const existing = blockPropsMap.get(methodName);
      if ((existing.rw === 'write-only' && !isSetter) || (existing.rw === 'read-only' && isSetter)) {
        existing.rw = 'read-write';
      }
      if (desc && !existing.description) existing.description = desc;
      if (isDeprecated === 'true') existing.deprecated = 'true';
    }
  }

  // Build standard components.json object matching official App Inventor specification
  const minSdkVal = String(options.minSdk || designerComp.androidMinSdk || '7');
  const targetSdkVal = String(options.targetSdk || '36');

  const isNonVis = designerComp.nonVisible !== undefined ? (String(designerComp.nonVisible).toLowerCase() !== 'false') : true;
  const compVersion = parseInt(designerComp.version, 10) || 1;
  const compMinSdk = parseInt(minSdkVal, 10) || 14;
  const compTargetSdk = parseInt(targetSdkVal, 10) || 36;

  const sanitizeDesc = (s) => (s || '').replace(/&(?!(amp|lt|gt|quot|apos);)/g, 'and');

  const componentJson = {
    categoryString: designerComp.category || 'EXTENSION',
    dateBuilt: new Date().toISOString().split('T')[0],
    nonVisible: isNonVis ? 'true' : 'false',
    iconName: designerComp.iconName ? `aiwebres/${designerComp.iconName.replace(/^aiwebres\//, '')}` : 'aiwebres/icon.png',
    methods: methods.map(m => ({
      ...m,
      description: sanitizeDesc(m.description)
    })),
    blockProperties: Array.from(blockPropsMap.values()),
    helpUrl: designerComp.helpUrl || '',
    licenseName: designerComp.licenseName || '',
    type: fullType,
    androidMinSdk: String(compMinSdk),
    version: String(compVersion),
    external: 'true',
    showOnPalette: 'true',
    name: className,
    helpString: sanitizeDesc(designerComp.description || `${className} Extension`),
    properties: Array.from(designerPropsMap.values()),
    events: events.map(ev => ({
      ...ev,
      description: sanitizeDesc(ev.description)
    }))
  };

  const buildInfo = {
    type: fullType,
    author: options.author || 'AIX Studio Pro 2027',
    compiledBy: 'Goshi CLI v1.0.0 (AIX Hub Store 2027)',
    permissions: Array.from(permissions),
    libraries: Array.from(declaredLibraries).filter(l => !l.endsWith('-runtime.jar') && !l.endsWith('-support.jar')),
    native: [],
    nativeLibraries: [],
    assets: [],
    activities: declaredActivities,
    broadcastReceiver: [],
    broadcastReceivers: declaredReceivers,
    services: declaredServices,
    contentProviders: [],
    queries: declaredQueries,
    metadata: [],
    activityMetadata: [],
    xmls: [],
    androidMinSdk: [compMinSdk]
  };

  return {
    packageName,
    className,
    fullType,
    components: [componentJson],
    buildInfo: [buildInfo],
    meta: {
      totalMethods: methods.length,
      totalEvents: events.length,
      totalProperties: designerPropsMap.size + blockPropsMap.size,
      permissions: Array.from(permissions)
    }
  };
}

function stripComments(code) {
  let result = '';
  let inString = false;
  let qChar = '';
  let inBlockComment = false;
  let inLineComment = false;

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const next = i + 1 < code.length ? code[i + 1] : '';

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        result += '\n';
      }
      continue;
    }

    if (inString) {
      result += ch;
      if (ch === '\\' && i + 1 < code.length) {
        result += code[++i];
      } else if (ch === qChar) {
        inString = false;
      }
      continue;
    }

    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = true;
      qChar = ch;
      result += ch;
      continue;
    }

    result += ch;
  }
  return result;
}

function parseDesignerComponent(code, defaultName) {
  const result = {
    version: '1',
    versionName: '1.0',
    description: `${defaultName} Extension`,
    category: 'EXTENSION',
    nonVisible: 'true',
    iconName: 'icon.png',
    helpUrl: '',
    licenseName: '',
    androidMinSdk: '14'
  };

  const match = code.match(/@(?:[\w\.]+\.)?DesignerComponent\s*\(/);
  if (!match) return result;

  const startParen = match.index + match[0].length - 1;
  let depth = 1;
  let inStr = false;
  let qChar = null;
  let endParen = -1;

  for (let i = startParen + 1; i < code.length; i++) {
    const ch = code[i];
    if (inStr) {
      if (ch === '\\') { i++; }
      else if (ch === qChar) { inStr = false; }
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      qChar = ch;
    } else if (ch === '(') {
      depth++;
    } else if (ch === ')') {
      depth--;
      if (depth === 0) {
        endParen = i;
        break;
      }
    }
  }

  if (endParen === -1) return result;
  const content = code.substring(startParen + 1, endParen);

  const versionM = content.match(/version\s*=\s*(\d+)/);
  if (versionM) result.version = versionM[1];

  const vnM = parseConcatenatedString(content, 'versionName');
  if (vnM) result.versionName = vnM;

  const descM = parseConcatenatedString(content, 'description');
  if (descM) result.description = descM;

  const iconM = content.match(/iconName\s*=\s*"([^"]+)"/);
  if (iconM) result.iconName = iconM[1];

  const helpM = content.match(/helpUrl\s*=\s*"([^"]+)"/);
  if (helpM) result.helpUrl = helpM[1];

  const licenseM = parseConcatenatedString(content, 'licenseName');
  if (licenseM) result.licenseName = licenseM;

  const nonVisM = content.match(/nonVisible\s*=\s*(true|false)/);
  if (nonVisM) result.nonVisible = nonVisM[1];

  const minSdkM = content.match(/androidMinSdk\s*=\s*(\d+)/);
  if (minSdkM) result.androidMinSdk = minSdkM[1];

  const catM = content.match(/category\s*=\s*(?:ComponentCategory\.)?(\w+)/);
  if (catM) result.category = catM[1].toUpperCase();

  return result;
}

function parseConcatenatedString(content, key) {
  if (!content) return null;
  const regex = new RegExp(`${key}\\s*=\\s*([\\s\\S]*?)(?:,\\s*\\w+\\s*=|\$)`);
  const match = content.match(regex);
  if (!match) return null;
  const raw = match[1].trim();
  const stringLiterals = raw.match(/"([^"\\]*(?:\\.[^"\\]*)*)"/g);
  if (stringLiterals) {
    return stringLiterals.map(s => s.slice(1, -1).replace(/\\"/g, '"')).join('');
  }
  return null;
}

function normalizeEditorType(raw) {
  if (!raw) return 'string';
  let t = String(raw).trim().replace(/^["']|["']$/g, '');
  t = t.replace(/^PropertyTypeConstants\./i, '');
  if (t.toUpperCase().startsWith('PROPERTY_TYPE_')) {
    t = t.slice('PROPERTY_TYPE_'.length);
  }
  const lower = t.toLowerCase();
  if (lower === 'boolean') return 'boolean';
  if (lower === 'color') return 'color';
  if (lower === 'integer') return 'integer';
  if (lower === 'float') return 'float';
  if (lower === 'non_negative_integer') return 'non_negative_integer';
  if (lower === 'non_negative_float') return 'non_negative_float';
  if (lower === 'string' || lower === 'text') return 'string';
  if (lower === 'textarea') return 'textArea';
  if (lower === 'asset') return 'asset';
  if (lower === 'choices') return 'choices';
  if (lower === 'component') return 'component';
  if (lower === 'toast_length') return 'toast_length';
  if (lower === 'typeface') return 'typeface';
  if (lower === 'visibility') return 'visibility';
  return lower;
}

function normalizeDefaultValue(raw) {
  if (raw === undefined || raw === null) return '';
  let v = String(raw).trim().replace(/^["']|["']$/g, '');
  
  const colorMap = {
    'Component.DEFAULT_VALUE_COLOR_BLACK': '&HFF000000',
    'Component.DEFAULT_VALUE_COLOR_WHITE': '&HFFFFFFFF',
    'Component.DEFAULT_VALUE_COLOR_NONE': '&H00FFFFFF',
    'Component.DEFAULT_VALUE_COLOR_DEFAULT': '&H00000000',
    'Component.DEFAULT_VALUE_COLOR_RED': '&HFFFF0000',
    'Component.DEFAULT_VALUE_COLOR_PINK': '&HFFFFC0CB',
    'Component.DEFAULT_VALUE_COLOR_ORANGE': '&HFFFFA500',
    'Component.DEFAULT_VALUE_COLOR_YELLOW': '&HFFFFFF00',
    'Component.DEFAULT_VALUE_COLOR_GREEN': '&HFF00FF00',
    'Component.DEFAULT_VALUE_COLOR_CYAN': '&HFF00FFFF',
    'Component.DEFAULT_VALUE_COLOR_BLUE': '&HFF0000FF',
    'Component.DEFAULT_VALUE_COLOR_MAGENTA': '&HFFFF00FF',
    'Component.DEFAULT_VALUE_COLOR_LIGHT_GRAY': '&HFFCCCCCC',
    'Component.DEFAULT_VALUE_COLOR_GRAY': '&HFF888888',
    'Component.DEFAULT_VALUE_COLOR_DARK_GRAY': '&HFF444444',
    'DEFAULT_VALUE_COLOR_BLACK': '&HFF000000',
    'DEFAULT_VALUE_COLOR_WHITE': '&HFFFFFFFF',
    'DEFAULT_VALUE_COLOR_NONE': '&H00FFFFFF',
    'DEFAULT_VALUE_COLOR_DEFAULT': '&H00000000'
  };
  return colorMap[v] || v;
}

function parseEditorArgs(argsStr) {
  if (!argsStr) return [];
  const match = argsStr.match(/editorArgs\s*=\s*\{([^}]*)\}/);
  if (match) {
    const literals = match[1].match(/"([^"\\]*(?:\\.[^"\\]*)*)"/g);
    if (literals) {
      return literals.map(s => s.slice(1, -1));
    }
  }
  const singleMatch = argsStr.match(/editorArgs\s*=\s*"([^"]*)"/);
  if (singleMatch) {
    return [singleMatch[1]];
  }
  return [];
}

function parsePermissions(code) {
  const permissions = new Set();
  const match = code.match(/@UsesPermissions\s*\(([\s\S]*?)\)/g);
  if (match) {
    for (const m of match) {
      const strings = m.match(/"([^"]+)"/g);
      if (strings) {
        for (const s of strings) {
          const rawPerms = s.replace(/"/g, '').split(',');
          for (const perm of rawPerms) {
            const clean = perm.trim();
            if (clean.length > 0) {
              permissions.add(clean);
            }
          }
        }
      }
    }
  }
  return Array.from(permissions);
}

function parseLibraries(code) {
  const libraries = new Set();
  const match = code.match(/@UsesLibraries\s*\(([\s\S]*?)\)/g);
  if (match) {
    for (const m of match) {
      const strings = m.match(/"([^"]+)"/g);
      if (strings) {
        for (const s of strings) {
          const clean = s.replace(/"/g, '').trim();
          clean.split(',').map(x => x.trim()).filter(Boolean).forEach(lib => {
            libraries.add(lib);
          });
        }
      }
    }
  }
  return Array.from(libraries);
}

function parseActivities(code) {
  const activities = new Set();
  const match = code.match(/@UsesActivities\s*\(([\s\S]*?)\)/g);
  if (match) {
    for (const m of match) {
      const strings = m.match(/"([^"\\]*(?:\\.[^"\\]*)*)"/g);
      if (strings) {
        for (const s of strings) {
          const act = s.slice(1, -1).replace(/\\"/g, '"').trim();
          if (act.length > 0) {
            activities.add(act);
          }
        }
      }
    }
  }
  return Array.from(activities);
}

function parseServices(code) {
  const services = new Set();
  const match = code.match(/@UsesServices\s*\(([\s\S]*?)\)/g);
  if (match) {
    for (const m of match) {
      const strings = m.match(/"([^"\\]*(?:\\.[^"\\]*)*)"/g);
      if (strings) {
        for (const s of strings) {
          const srv = s.slice(1, -1).replace(/\\"/g, '"').trim();
          if (srv.length > 0) {
            services.add(srv);
          }
        }
      }
    }
  }
  return Array.from(services);
}

function parseQueries(code) {
  const queries = new Set();
  const match = code.match(/@UsesQueries\s*\(([\s\S]*?)\)/g);
  if (match) {
    for (const m of match) {
      const strings = m.match(/"([^"\\]*(?:\\.[^"\\]*)*)"/g);
      if (strings) {
        for (const s of strings) {
          const q = s.slice(1, -1).replace(/\\"/g, '"').trim();
          if (q.length > 0) {
            queries.add(q);
          }
        }
      }
    }
  }
  return Array.from(queries);
}

function parseBroadcastReceivers(code) {
  const receivers = new Set();
  const match = code.match(/@UsesBroadcastReceivers\s*\(([\s\S]*?)\)/g);
  if (match) {
    for (const m of match) {
      const strings = m.match(/"([^"\\]*(?:\\.[^"\\]*)*)"/g);
      if (strings) {
        for (const s of strings) {
          const r = s.slice(1, -1).replace(/\\"/g, '"').trim();
          if (r.length > 0) {
            receivers.add(r);
          }
        }
      }
    }
  }
  return Array.from(receivers);
}

function javaTypeToYailType(javaType) {
  if (!javaType) return 'text';
  const jt = javaType.trim();
  if (jt === 'String' || jt === 'java.lang.String' || jt === 'CharSequence') return 'text';
  if (['int', 'Integer', 'long', 'Long', 'float', 'Float', 'double', 'Double', 'short', 'Short', 'byte', 'Byte'].includes(jt)) return 'number';
  if (jt === 'boolean' || jt === 'Boolean') return 'boolean';
  if (jt.includes('YailList') || jt.startsWith('List<') || jt === 'List' || jt.endsWith('[]')) return 'list';
  if (jt.includes('YailDictionary') || jt.startsWith('Map<') || jt === 'Map') return 'dictionary';
  if (jt.includes('Component') || jt.includes('AndroidViewComponent') || jt.includes('Arrangement')) return 'component';
  if (jt === 'void') return null;
  return 'any';
}

function parseParams(paramsRaw) {
  if (!paramsRaw || paramsRaw.trim() === '') return [];
  const parts = paramsRaw.split(',');
  const params = [];

  for (const part of parts) {
    const clean = part.trim();
    if (!clean) continue;
    const tokens = clean.split(/\s+/).filter(t => !['final', '@Nullable', '@NonNull'].includes(t));
    if (tokens.length >= 2) {
      const type = tokens[tokens.length - 2];
      const name = tokens[tokens.length - 1];
      params.push({
        name: name,
        type: javaTypeToYailType(type) || 'any'
      });
    }
  }
  return params;
}

module.exports = {
  parseJavaSource
};
