/**
 * AIX Studio Pro 2027 - Modern Responsive Extension User Guide & Documentation Generator
 * Generates an ultra-modern, fully responsive, standalone guide.html for any extension project.
 * 100% self-contained: zero external CDNs, works completely offline or online.
 * Privacy-focused: Zero local paths, zero sensitive tokens, zero third-party jar leakage.
 */

const { parseJavaSource } = require('./parser');

const PARAM_DOCS = {
  query: '<strong>Search Term / Keyword:</strong> جس قسم کا بزنس یا جگہ تلاش کرنی ہے۔ e.g. <span class="api-code-pill">"Restaurant"</span>, <span class="api-code-pill">"Hospital"</span>, <span class="api-code-pill">"Pharmacy"</span>, <span class="api-code-pill">"Gym"</span>, <span class="api-code-pill">"Hotel"</span>.',
  cityname: '<strong>City / Area Name:</strong> مطلوبہ شہر یا علاقہ۔ e.g. <span class="api-code-pill">"Lahore"</span>, <span class="api-code-pill">"Karachi"</span>, <span class="api-code-pill">"Dubai"</span>, <span class="api-code-pill">"London"</span>. Leave blank <code>""</code> to search in query directly.',
  maxresults: '<strong>Max Results Count:</strong> زیادہ سے زیادہ مطلوبہ رزلٹس کی تعداد۔ e.g. <span class="api-code-pill">10</span>, <span class="api-code-pill">20</span>, <span class="api-code-pill">50</span> (Default: <code>20</code>).',
  latitude: '<strong>GPS Latitude:</strong> ڈیسیمل کوآرڈینیٹ۔ e.g. <span class="api-code-pill">31.5204</span> (Lahore), <span class="api-code-pill">24.8607</span> (Karachi), <span class="api-code-pill">25.2048</span> (Dubai).',
  longitude: '<strong>GPS Longitude:</strong> ڈیسیمل کوآرڈینیٹ۔ e.g. <span class="api-code-pill">74.3587</span> (Lahore), <span class="api-code-pill">67.0011</span> (Karachi), <span class="api-code-pill">55.2708</span> (Dubai).',
  radiusmeters: '<strong>Search Radius in Meters:</strong> تلاش کا دائرہ میٹرز میں۔ e.g. <span class="api-code-pill">1000</span> (1km), <span class="api-code-pill">3000</span> (3km), <span class="api-code-pill">5000</span> (5km).',
  radius: '<strong>Radius in Meters:</strong> دائرہ کار میٹرز میں۔ e.g. <span class="api-code-pill">500</span>, <span class="api-code-pill">2000</span>.',
  category: '<strong>Category Filter:</strong> کیٹیگری فلٹر۔ e.g. <span class="api-code-pill">"restaurant"</span>, <span class="api-code-pill">"hospital"</span>, <span class="api-code-pill">"bank"</span>, <span class="api-code-pill">"atm"</span>.',
  placeid: '<strong>Place ID String:</strong> بزنس کی منفرد پلیس آئی ڈی۔ e.g. <span class="api-code-pill">"ChIJN1t_tDeuEmsRUsoyG83frY4"</span>.',
  container: '<strong>Layout Container:</strong> وہ ارینجمنٹ جس میں میپ ظاہر ہوگا۔ e.g. <span class="api-code-pill">VerticalArrangement1</span> or <span class="api-code-pill">HorizontalArrangement1</span>.',
  googleapikey: '<strong>Google API Key:</strong> گوگل کلاؤڈ API Key۔ e.g. <span class="api-code-pill">"AIzaSy..."</span> (Leave blank <code>""</code> for free preview mode).',
  apikey: '<strong>API Key:</strong> تصدیقی کی کوڈ۔ e.g. <span class="api-code-pill">"AIzaSy..."</span>.',
  zoom: '<strong>Camera Zoom Scale:</strong> زوم لیول 0.0 سے 22.0 تک۔ e.g. <span class="api-code-pill">14.0</span> (گلیوں کے لیے), <span class="api-code-pill">10.0</span> (پورے شہر کے لیے), <span class="api-code-pill">18.0</span> (عمارت کے لیے).',
  tilt: '<strong>3D Tilt Angle:</strong> 3D کیمرہ ٹلٹ ڈگری (0 سے 45 تک)۔ e.g. <span class="api-code-pill">30.0</span>.',
  bearing: '<strong>Compass Heading:</strong> کیمرے کا رخ 0 سے 360 ڈگری۔ e.g. <span class="api-code-pill">90.0</span> (East), <span class="api-code-pill">180.0</span> (South).',
  durationms: '<strong>Duration in Milliseconds:</strong> اینیمیشن کا وقت ملی سیکنڈز میں۔ e.g. <span class="api-code-pill">1000</span> (1s), <span class="api-code-pill">2000</span> (2s).',
  markerid: '<strong>Unique Marker Tag:</strong> مارکر کا منفرد نام۔ e.g. <span class="api-code-pill">"car_1"</span>, <span class="api-code-pill">"user_loc"</span>, <span class="api-code-pill">"hotel_pin"</span>.',
  title: '<strong>Title Text:</strong> مارکر کا مین عنوان۔ e.g. <span class="api-code-pill">"Pearl Continental Hotel"</span>.',
  snippet: '<strong>Subtitle Text:</strong> ثانوی تفصیل۔ e.g. <span class="api-code-pill">"5-Star Luxury Hotel"</span>.',
  iconurlorpath: '<strong>Custom Icon Asset/URL:</strong> کسٹم آئیکن امیج فائل یا URL۔ e.g. <span class="api-code-pill">"car.png"</span> or <span class="api-code-pill">""</span> (ڈیفالٹ ریڈ پن).',
  draggable: '<strong>Allow Dragging:</strong> کیا صارف مارکر کو گھسیٹ سکے؟ <span class="api-code-pill">true</span> / <span class="api-code-pill">false</span>.',
  alpha: '<strong>Opacity:</strong> شفافیت 0.0 سے 1.0 تک۔ e.g. <span class="api-code-pill">1.0</span> (فل واضح).',
  rotation: '<strong>Marker Rotation:</strong> مارکر کا گھماؤ 0 سے 360 ڈگری۔ e.g. <span class="api-code-pill">45.0</span>.',
  polylineid: '<strong>Polyline ID:</strong> لائن کا منفرد نام۔ e.g. <span class="api-code-pill">"route_1"</span>.',
  coordinatesjson: '<strong>Coordinates JSON Array:</strong> پولی لائن پوائنٹس کا JSON۔ e.g. <span class="api-code-pill">"[{\"lat\":31.52,\"lng\":74.35},{\"lat\":31.53,\"lng\":74.36}]"</span>.',
  colorhex: '<strong>Hex Color Code:</strong> ہیکس کلر کوڈ۔ e.g. <span class="api-code-pill">"#1A73E8"</span> (نیلا), <span class="api-code-pill">"#FF0000"</span> (سرخ).',
  widthpx: '<strong>Line Width in Pixels:</strong> لائن کی موٹائی۔ e.g. <span class="api-code-pill">4</span>, <span class="api-code-pill">6</span>.',
  strokecolorhex: '<strong>Border Color Hex:</strong> بارڈر کا رنگ۔ e.g. <span class="api-code-pill">"#FF0000"</span>.',
  strokewidthpx: '<strong>Border Width in Pixels:</strong> بارڈر کی موٹائی۔ e.g. <span class="api-code-pill">2</span>, <span class="api-code-pill">4</span>.',
  fillcolorhex: '<strong>Fill Color with Alpha:</strong> اندرونی رنگ مع شفافیت۔ e.g. <span class="api-code-pill">"#40FF0000"</span> (ہلکا سرخ).',
  polygonid: '<strong>Polygon ID:</strong> پولی گون کا منفرد نام۔ e.g. <span class="api-code-pill">"zone_area"</span>.',
  circleid: '<strong>Circle ID:</strong> دائرے کا منفرد نام۔ e.g. <span class="api-code-pill">"delivery_zone"</span>.',
  centerlat: '<strong>Circle Center Latitude:</strong> دائرے کے مرکز کا لیٹی ٹیوڈ۔ e.g. <span class="api-code-pill">31.5204</span>.',
  centerlng: '<strong>Circle Center Longitude:</strong> دائرے کے مرکز کا لانگی ٹیوڈ۔ e.g. <span class="api-code-pill">74.3587</span>.',
  origin: '<strong>Origin Address / LatLng:</strong> روانگی کا پتہ یا کوآرڈینیٹس۔ e.g. <span class="api-code-pill">"Lahore Airport"</span> or <span class="api-code-pill">"31.5204,74.3587"</span>.',
  destination: '<strong>Destination Address / LatLng:</strong> منزل کا پتہ یا کوآرڈینیٹس۔ e.g. <span class="api-code-pill">"Gulberg, Lahore"</span> or <span class="api-code-pill">"31.5085,74.3524"</span>.',
  travelmode: '<strong>Travel Mode:</strong> سفر کا طریقہ۔ e.g. <span class="api-code-pill">"driving"</span>, <span class="api-code-pill">"walking"</span>, <span class="api-code-pill">"bicycling"</span>, <span class="api-code-pill">"transit"</span>.',
  avoidtolls: '<strong>Avoid Tolls:</strong> ٹول پلازہ سے بچنا ہے۔ <span class="api-code-pill">true</span> / <span class="api-code-pill">false</span>.',
  geofenceid: '<strong>Geofence ID:</strong> جیو فینس باؤنڈری کا نام۔ e.g. <span class="api-code-pill">"home_fence"</span>.',
  transitiontype: '<strong>Trigger Type:</strong> باؤنڈری کراسنگ قسم۔ e.g. <span class="api-code-pill">"ENTER"</span>, <span class="api-code-pill">"EXIT"</span>, or <span class="api-code-pill">"BOTH"</span>.',
  targetlat: '<strong>Target Latitude:</strong> گاڑی کا نیا لیٹی ٹیوڈ۔ e.g. <span class="api-code-pill">31.5250</span>.',
  targetlng: '<strong>Target Longitude:</strong> گاڑی کا نیا لانگی ٹیوڈ۔ e.g. <span class="api-code-pill">74.3600</span>.',
  targetbearing: '<strong>Target Heading Angle:</strong> گاڑی کے مڑنے کا اینگل 0 سے 360 ڈگری۔ e.g. <span class="api-code-pill">85.0</span>.',
  email: '<strong>Developer / User Email:</strong> لائسنس کے لیے رجسٹرڈ ای میل ایڈریس۔ e.g. <span class="api-code-pill">"user@gmail.com"</span>.',
  itemid: '<strong>Extension Item ID:</strong> ایکسٹینشن آئٹم کوڈ۔ e.g. <span class="api-code-pill">"APP-1789192048571634"</span>.'
};

function getParamDoc(paramName, methodName) {
  const k = (paramName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  return PARAM_DOCS[k] || `Argument passed to <code>${methodName}</code>`;
}

class GuideGenerator {
  /**
   * Generates responsive, interactive guide.html string for an extension project
   * @param {Object} projectData
   * @returns {string} Standalone HTML content
   */
  static generate(projectData = {}) {
    const pName = projectData.projectName || 'MyExtension';
    const author = projectData.author || 'Abid Ali Bhatti (AIX Hub)';
    const version = projectData.version || '1.0';
    const minSdk = projectData.minSdk || 14;
    const targetSdk = projectData.targetSdk || 36;
    const description = projectData.description || 'App Inventor / Kodular Extension Project';
    const files = Array.isArray(projectData.files) ? projectData.files : [];

    // Parse all Java source files
    let allMethods = [];
    let allEvents = [];
    let allBlockProperties = [];
    let allDesignerProperties = [];
    let allPermissions = new Set();
    let mainComponent = null;

    for (const f of files) {
      const code = f.code || '';
      if (!code.trim()) continue;

      try {
        const parsed = parseJavaSource(code, { author, minSdk, targetSdk });
        if (parsed.components && parsed.components.length > 0) {
          const comp = parsed.components[0];
          if (!mainComponent && code.includes('@DesignerComponent')) {
            mainComponent = comp;
          }

          if (Array.isArray(comp.methods)) allMethods.push(...comp.methods);
          if (Array.isArray(comp.events)) allEvents.push(...comp.events);
          if (Array.isArray(comp.blockProperties)) allBlockProperties.push(...comp.blockProperties);
          if (Array.isArray(comp.properties)) allDesignerProperties.push(...comp.properties);
        }

        if (parsed.buildInfo && parsed.buildInfo[0]) {
          const bi = parsed.buildInfo[0];
          if (Array.isArray(bi.permissions)) {
            bi.permissions.forEach(p => {
              // Strip internal or raw strings
              const cleanP = p.replace(/android\.permission\./g, '');
              allPermissions.add(cleanP);
            });
          }
        }
      } catch (e) {
        // Fallback for manual or partial code
      }
    }

    const compName = mainComponent ? mainComponent.name : pName;
    const compCategory = mainComponent ? mainComponent.categoryString : 'EXTENSION';
    const compDescription = mainComponent ? (mainComponent.helpString || description) : description;
    const compNonVisible = mainComponent ? (mainComponent.nonVisible !== 'false') : true;
    const compType = mainComponent ? mainComponent.type : (projectData.packageName ? `${projectData.packageName}.${compName}` : `aixhub.store.${compName}`);
    const compPackage = compType.includes('.') ? compType.substring(0, compType.lastIndexOf('.')) : 'aixhub.store';

    // Deduplicate lists by name
    const uniqueMethods = [];
    const seenMethods = new Set();
    allMethods.forEach(m => {
      if (!seenMethods.has(m.name)) {
        seenMethods.add(m.name);
        uniqueMethods.push(m);
      }
    });

    const uniqueEvents = [];
    const seenEvents = new Set();
    allEvents.forEach(e => {
      if (!seenEvents.has(e.name)) {
        seenEvents.add(e.name);
        uniqueEvents.push(e);
      }
    });

    const uniqueProps = [];
    const seenProps = new Set();
    allBlockProperties.forEach(p => {
      if (!seenProps.has(p.name)) {
        seenProps.add(p.name);
        uniqueProps.push(p);
      }
    });

    // Clean description formatter
    const formatDesc = (desc) => {
      if (!desc) return '<span class="text-muted">No description provided.</span>';
      if (/<[a-z][\s\S]*>/i.test(desc)) {
        return desc;
      }
      return desc
        .replace(/\\n/g, '<br>')
        .replace(/\r?\n/g, '<br>')
        .replace(/\b(\d+\.\s+[^<]+)/g, '<strong>$1</strong>');
    };

    const permArray = Array.from(allPermissions);

    return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title>${compName} Pro • Documentation & User Guide</title>
  <meta name="description" content="Official documentation, block references, and integration guide for ${compName} Extension for Kodular, App Inventor, and Niotron.">
  <style>
    :root {
      --bg-body: #070a12;
      --bg-surface: #0e1526;
      --bg-card: #151f38;
      --bg-card-hover: #1e2b4d;
      --border-color: #24345c;
      --border-focus: #38bdf8;
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --accent-purple: #a855f7;
      --accent-purple-glow: rgba(168, 85, 247, 0.25);
      --accent-gold: #f59e0b;
      --accent-gold-glow: rgba(245, 158, 11, 0.25);
      --accent-green: #10b981;
      --accent-green-glow: rgba(16, 185, 129, 0.25);
      --accent-blue: #38bdf8;
      --accent-blue-glow: rgba(56, 189, 248, 0.25);
      --code-bg: #0b1120;
      --shadow-sm: 0 4px 12px rgba(0,0,0,0.3);
      --shadow-md: 0 10px 30px rgba(0,0,0,0.45);
      --radius-sm: 8px;
      --radius-md: 12px;
      --radius-lg: 18px;
    }

    [data-theme="light"] {
      --bg-body: #f8fafc;
      --bg-surface: #ffffff;
      --bg-card: #f1f5f9;
      --bg-card-hover: #e2e8f0;
      --border-color: #cbd5e1;
      --border-focus: #0284c7;
      --text-main: #0f172a;
      --text-muted: #64748b;
      --accent-purple: #9333ea;
      --accent-purple-glow: rgba(147, 51, 234, 0.15);
      --accent-gold: #d97706;
      --accent-gold-glow: rgba(217, 119, 6, 0.15);
      --accent-green: #059669;
      --accent-green-glow: rgba(5, 150, 105, 0.15);
      --accent-blue: #0284c7;
      --accent-blue-glow: rgba(2, 132, 199, 0.15);
      --code-bg: #e2e8f0;
      --shadow-sm: 0 2px 8px rgba(15, 23, 42, 0.08);
      --shadow-md: 0 8px 20px rgba(15, 23, 42, 0.1);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; }
    body { background-color: var(--bg-body); color: var(--text-main); line-height: 1.6; min-height: 100vh; }

    /* Top Navigation Bar */
    .navbar {
      position: sticky; top: 0; z-index: 100;
      background: rgba(14, 21, 38, 0.88);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border-color);
      display: flex; align-items: center; justify-content: space-between;
      padding: 0.85rem 2rem;
    }
    .nav-brand { display: flex; align-items: center; gap: 0.75rem; text-decoration: none; color: var(--text-main); font-weight: 800; font-size: 1.2rem; }
    .nav-logo-icon { width: 34px; height: 34px; border-radius: 8px; background: linear-gradient(135deg, #38bdf8, #a855f7); display: flex; align-items: center; justify-content: center; font-weight: 900; color: #fff; font-size: 1.1rem; box-shadow: 0 4px 12px rgba(56, 189, 248, 0.35); }
    .nav-badge { background: linear-gradient(135deg, #38bdf8, #a855f7); color: #fff; font-size: 0.72rem; padding: 0.2rem 0.65rem; border-radius: 20px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
    .nav-actions { display: flex; align-items: center; gap: 0.65rem; }
    .btn-nav { background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.45rem 0.9rem; border-radius: var(--radius-sm); font-size: 0.85rem; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 0.4rem; transition: all 0.2s ease; }
    .btn-nav:hover { background: var(--bg-card-hover); border-color: var(--border-focus); transform: translateY(-1px); }
    .btn-nav-primary { background: linear-gradient(135deg, #2563eb, #7c3aed); color: #fff; border-color: transparent; box-shadow: 0 4px 14px rgba(37, 99, 235, 0.35); }
    .btn-nav-primary:hover { opacity: 0.95; transform: translateY(-1px); }
    .btn-whatsapp { background: #128c7e; color: #fff; border-color: #128c7e; }
    .btn-whatsapp:hover { background: #075e54; }

    /* Layout */
    .container { max-width: 1350px; margin: 0 auto; padding: 2rem 1.5rem; display: grid; grid-template-columns: 260px 1fr; gap: 2.5rem; }
    @media (max-width: 992px) {
      .container { grid-template-columns: 1fr; padding: 1.25rem 1rem; gap: 1.5rem; }
      .sidebar { display: none; }
      .navbar { padding: 0.75rem 1rem; }
    }

    /* Sticky Sidebar Navigation */
    .sidebar { position: sticky; top: 5.5rem; height: calc(100vh - 6.5rem); overflow-y: auto; padding-right: 0.5rem; }
    .sidebar-section-title { font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted); letter-spacing: 1.2px; margin-bottom: 0.65rem; }
    .sidebar-menu { list-style: none; margin-bottom: 1.8rem; }
    .sidebar-menu li { margin-bottom: 0.3rem; }
    .sidebar-menu a { display: flex; align-items: center; justify-content: space-between; padding: 0.5rem 0.85rem; border-radius: var(--radius-sm); color: var(--text-muted); text-decoration: none; font-size: 0.9rem; font-weight: 500; transition: all 0.15s ease; border: 1px solid transparent; }
    .sidebar-menu a:hover { color: var(--text-main); background: var(--bg-card); border-color: var(--border-color); }
    .sidebar-menu a.active { color: var(--accent-blue); background: var(--bg-card); border-color: var(--border-focus); font-weight: 700; }
    .count-pill { font-size: 0.75rem; padding: 0.15rem 0.5rem; border-radius: 12px; background: var(--bg-surface); border: 1px solid var(--border-color); color: var(--text-muted); font-weight: 700; }

    /* Hero Banner */
    .hero { background: linear-gradient(135deg, rgba(56, 189, 248, 0.12), rgba(168, 85, 247, 0.12)); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 2.2rem; margin-bottom: 2rem; position: relative; overflow: hidden; box-shadow: var(--shadow-sm); }
    .hero-glow { position: absolute; right: -50px; top: -50px; width: 220px; height: 220px; background: radial-gradient(circle, var(--accent-blue-glow) 0%, transparent 70%); pointer-events: none; }
    .hero-tags { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
    .hero-tag { font-size: 0.75rem; font-weight: 700; padding: 0.25rem 0.75rem; border-radius: 20px; background: var(--bg-surface); border: 1px solid var(--border-color); color: var(--accent-blue); }
    .hero-title { font-size: 2.3rem; font-weight: 900; line-height: 1.2; margin-bottom: 0.6rem; color: #fff; }
    .hero-package { font-family: monospace; font-size: 0.92rem; color: var(--accent-blue); background: var(--code-bg); padding: 0.35rem 0.8rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); display: inline-flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; cursor: pointer; }
    .hero-desc { font-size: 1.05rem; color: var(--text-muted); max-width: 820px; margin-bottom: 1.5rem; line-height: 1.6; }

    /* Stats Grid */
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; }
    .stat-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.1rem; text-align: center; }
    .stat-val { font-size: 1.7rem; font-weight: 900; color: #fff; }
    .stat-lbl { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700; margin-top: 0.25rem; }

    /* Quick Start Steps */
    .section-title { font-size: 1.45rem; font-weight: 800; margin-bottom: 1.25rem; display: flex; align-items: center; gap: 0.6rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--border-color); color: #fff; }
    .steps-container { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1rem; margin-bottom: 2.5rem; }
    .step-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.4rem; position: relative; }
    .step-num { position: absolute; top: 1rem; right: 1rem; width: 28px; height: 28px; border-radius: 50%; background: var(--bg-card); color: var(--accent-blue); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.85rem; border: 1px solid var(--border-color); }
    .step-icon { font-size: 1.8rem; margin-bottom: 0.6rem; }
    .step-title { font-weight: 800; font-size: 1.05rem; margin-bottom: 0.4rem; }
    .step-text { font-size: 0.88rem; color: var(--text-muted); line-height: 1.5; }

    /* Architecture & Permissions Box (Clean, zero private info) */
    .specs-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.6rem; margin-bottom: 2.5rem; }
    .spec-badge-box { background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: var(--radius-sm); padding: 0.9rem 1.2rem; display: flex; align-items: center; gap: 0.8rem; margin-bottom: 1.2rem; }
    .spec-badge-icon { font-size: 1.4rem; color: var(--accent-green); }
    .spec-badge-text { font-size: 0.9rem; color: var(--text-main); font-weight: 600; }
    .spec-list { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.6rem; }
    .spec-item { font-family: monospace; font-size: 0.85rem; padding: 0.35rem 0.8rem; border-radius: var(--radius-sm); background: var(--bg-card); border: 1px solid var(--border-color); display: inline-flex; align-items: center; gap: 0.4rem; color: var(--text-main); }

    /* Security & Registration Guide Box */
    .security-guide-card {
      background: linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(124, 58, 237, 0.08));
      border: 1px solid rgba(56, 189, 248, 0.25);
      border-radius: var(--radius-md);
      padding: 1.6rem;
      margin-bottom: 2.5rem;
    }
    .security-steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; margin-top: 1rem; }
    .security-step { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 1rem; }
    .sec-badge { font-size: 0.72rem; padding: 0.2rem 0.55rem; border-radius: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; display: inline-block; margin-bottom: 0.5rem; }
    .sec-badge-free { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
    .sec-badge-secure { background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }

    /* Search & Filter Toolbar */
    .filter-toolbar {
      position: sticky; top: 4.8rem; z-index: 90;
      background: rgba(14, 21, 38, 0.95);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 0.85rem 1.2rem;
      margin-bottom: 1.8rem;
      display: flex; flex-wrap: wrap; gap: 0.85rem; align-items: center; justify-content: space-between;
      box-shadow: var(--shadow-sm);
    }
    .search-box { position: relative; flex: 1; min-width: 240px; }
    .search-input { width: 100%; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-main); padding: 0.6rem 0.9rem 0.6rem 2.3rem; border-radius: var(--radius-sm); font-size: 0.92rem; outline: none; transition: border-color 0.2s; }
    .search-input:focus { border-color: var(--border-focus); box-shadow: 0 0 0 2px var(--accent-blue-glow); }
    .search-icon { position: absolute; left: 0.8rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); font-size: 0.95rem; pointer-events: none; }
    .filter-chips { display: flex; gap: 0.45rem; flex-wrap: wrap; }
    .filter-chip { background: var(--bg-card); color: var(--text-muted); border: 1px solid var(--border-color); padding: 0.4rem 0.85rem; border-radius: 20px; font-size: 0.82rem; font-weight: 700; cursor: pointer; transition: all 0.15s ease; }
    .filter-chip:hover { color: var(--text-main); background: var(--bg-card-hover); }
    .filter-chip.active { background: linear-gradient(135deg, #38bdf8, #818cf8); color: #fff; border-color: transparent; }

    /* Visual Block Cards */
    .block-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.4rem; margin-bottom: 1.25rem; transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s; }
    .block-card:hover { border-color: var(--border-focus); box-shadow: var(--shadow-md); transform: translateY(-1px); }

    /* App Inventor Block Graphics */
    .ai-block-method {
      display: inline-flex; align-items: center; flex-wrap: wrap;
      background: linear-gradient(180deg, #7b52ab 0%, #5e388c 100%);
      color: #fff; font-family: monospace; font-size: 0.88rem; font-weight: 700;
      padding: 0.45rem 0.95rem; border-radius: 6px 14px 14px 6px;
      box-shadow: 0 3px 6px rgba(0,0,0,0.3);
      border-left: 4px solid #4527a0;
      margin-bottom: 0.75rem;
      gap: 0.5rem;
    }
    .ai-block-method .block-tag { background: rgba(0,0,0,0.28); padding: 0.15rem 0.45rem; border-radius: 4px; font-size: 0.75rem; }

    .ai-block-event {
      display: inline-flex; align-items: center; flex-wrap: wrap;
      background: linear-gradient(180deg, #b0882e 0%, #8c671b 100%);
      color: #fff; font-family: monospace; font-size: 0.88rem; font-weight: 700;
      padding: 0.45rem 0.95rem; border-radius: 6px 14px 14px 6px;
      box-shadow: 0 3px 6px rgba(0,0,0,0.3);
      border-left: 4px solid #73510e;
      margin-bottom: 0.75rem;
      gap: 0.5rem;
    }

    .ai-block-prop {
      display: inline-flex; align-items: center; flex-wrap: wrap;
      background: linear-gradient(180deg, #25663e 0%, #1a472a 100%);
      color: #fff; font-family: monospace; font-size: 0.88rem; font-weight: 700;
      padding: 0.45rem 0.95rem; border-radius: 6px 14px 14px 6px;
      box-shadow: 0 3px 6px rgba(0,0,0,0.3);
      border-left: 4px solid #10341c;
      margin-bottom: 0.75rem;
      gap: 0.5rem;
    }

    .param-pill { background: rgba(255,255,255,0.2); padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.8rem; font-weight: 700; }
    .block-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 0.6rem; }
    .block-meta { font-size: 0.8rem; color: var(--text-muted); font-weight: 600; }
    .block-desc { font-size: 0.94rem; color: var(--text-main); margin-bottom: 0.85rem; line-height: 1.55; }

    /* Parameter Table */
    .param-table { width: 100%; border-collapse: collapse; margin-top: 0.85rem; font-size: 0.85rem; }
    .param-table th, .param-table td { padding: 0.55rem 0.75rem; border: 1px solid var(--border-color); text-align: left; }
    .param-table th { background: var(--bg-card); color: var(--text-muted); font-weight: 700; }
    .param-table td { background: var(--bg-surface); }
    .type-badge { font-family: monospace; font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px; background: var(--bg-card); color: var(--accent-blue); border: 1px solid var(--border-color); font-weight: 700; }

    /* Footer */
    footer { border-top: 1px solid var(--border-color); background: var(--bg-surface); text-align: center; padding: 2.5rem 1rem; color: var(--text-muted); font-size: 0.88rem; margin-top: 3.5rem; }
    footer a { color: var(--accent-blue); text-decoration: none; font-weight: 600; }
    footer a:hover { text-decoration: underline; }

    /* API Setup Guide Styles */
    .api-guide-card {
      background: linear-gradient(135deg, rgba(26, 115, 232, 0.12), rgba(168, 85, 247, 0.1));
      border: 1px solid rgba(56, 189, 248, 0.35);
      border-radius: var(--radius-lg);
      padding: 2.2rem;
      margin-bottom: 2.5rem;
      position: relative;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
    }
    .api-guide-card::before {
      content: "";
      position: absolute;
      top: -60px;
      right: -60px;
      width: 200px;
      height: 200px;
      background: radial-gradient(circle, rgba(56, 189, 248, 0.3), transparent 70%);
      pointer-events: none;
    }
    .api-actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 1rem;
      margin: 1.5rem 0;
    }
    .api-action-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.25rem;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      color: var(--text-main);
      text-decoration: none;
      font-weight: 600;
      font-size: 0.92rem;
      transition: all 0.25s ease;
    }
    .api-action-btn:hover {
      background: var(--bg-card-hover);
      border-color: var(--border-focus);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(56, 189, 248, 0.25);
      color: #38bdf8;
    }
    .api-action-btn .btn-left {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .api-action-btn .btn-arrow {
      color: var(--accent-blue);
      font-size: 1.15rem;
      font-weight: bold;
    }
    .api-code-pill {
      display: inline-block;
      background: var(--code-bg);
      color: #38bdf8;
      padding: 0.25rem 0.6rem;
      border-radius: 5px;
      font-family: monospace;
      font-size: 0.85rem;
      border: 1px solid rgba(56, 189, 248, 0.25);
    }
    .direct-link-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: linear-gradient(135deg, #1a73e8, #1557b0);
      color: #fff !important;
      font-weight: 600;
      font-size: 0.85rem;
      padding: 0.45rem 1rem;
      border-radius: 6px;
      text-decoration: none;
      margin-top: 0.4rem;
      transition: all 0.2s ease;
      box-shadow: 0 3px 8px rgba(26, 115, 232, 0.3);
    }
    .direct-link-btn:hover {
      background: linear-gradient(135deg, #1557b0, #0d47a1);
      transform: translateY(-1px);
      box-shadow: 0 5px 15px rgba(26, 115, 232, 0.4);
    }

    /* Print View */
    @media print {
      .navbar, .filter-toolbar, .sidebar, .btn-nav { display: none !important; }
      .container { grid-template-columns: 1fr; max-width: 100%; padding: 0; }
      body { background: #fff !important; color: #000 !important; }
      .block-card { page-break-inside: avoid; border: 1px solid #ccc; }
    }
  </style>
</head>
<body>

  <!-- Top Navbar -->
  <header class="navbar">
    <a href="#" class="nav-brand">
      <div class="nav-logo-icon">${compName.substring(0, 1)}</div>
      <span>${compName}</span>
      <span class="nav-badge">v${version}</span>
    </a>
    <div class="nav-actions">
      <button class="btn-nav" id="btnToggleTheme" title="Toggle Light / Dark Mode">
        <span id="themeIcon">☀️</span> <span id="themeText">Theme</span>
      </button>
      <a href="https://wa.me/923449490070" target="_blank" class="btn-nav btn-whatsapp">
        <span>💬</span> <span>WhatsApp</span>
      </a>
      <a href="#quickstart" class="btn-nav btn-nav-primary">
        <span>🚀</span> <span>Quick Start</span>
      </a>
    </div>
  </header>

  <div class="container">

    <!-- Sticky Navigation Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-section-title">Documentation</div>
      <ul class="sidebar-menu">
        <li><a href="#overview" class="active"><span>📌 Overview & Specs</span></a></li>
        <li><a href="#quickstart"><span>🚀 Quick Start Guide</span></a></li>
        <li><a href="#security"><span>🛡️ Activation & Security</span></a></li>
        <li><a href="#permissions"><span>📦 Permissions & Specs</span></a></li>
      </ul>

      <div class="sidebar-section-title">Blocks Reference</div>
      <ul class="sidebar-menu">
        <li><a href="#methods"><span>⚙️ Methods</span> <span class="count-pill">${uniqueMethods.length}</span></a></li>
        <li><a href="#events"><span>⚡ Events</span> <span class="count-pill">${uniqueEvents.length}</span></a></li>
        <li><a href="#properties"><span>🏷️ Properties</span> <span class="count-pill">${uniqueProps.length}</span></a></li>
      </ul>

      <div class="sidebar-section-title">Official Portal</div>
      <ul class="sidebar-menu">
        <li><a href="https://aixhub.store" target="_blank"><span>🌐 AIX Hub Store</span></a></li>
        <li><a href="https://wa.me/923449490070" target="_blank"><span>💬 WhatsApp Support</span></a></li>
      </ul>
    </aside>

    <!-- Main Content Area -->
    <main>

      <!-- Hero Header Section -->
      <section id="overview" class="hero">
        <div class="hero-glow"></div>
        <div class="hero-tags">
          <span class="hero-tag">✨ Official Release</span>
          <span class="hero-tag">📱 Kodular & Android</span>
          <span class="hero-tag">⚡ Ultra Performance</span>
        </div>
        <h1 class="hero-title">${compName} Pro</h1>
        <div class="hero-package" onclick="copyToClipboard('${compPackage}.${compName}')" title="Click to copy package name">
          <span>📦</span> <span>${compPackage}.${compName}</span>
          <span style="font-size:0.75rem; color:var(--text-muted);">(click to copy)</span>
        </div>
        <p class="hero-desc">${compDescription}</p>

        <!-- Quick Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-val" style="color:var(--accent-purple);">${uniqueMethods.length}</div>
            <div class="stat-lbl">Methods</div>
          </div>
          <div class="stat-card">
            <div class="stat-val" style="color:var(--accent-gold);">${uniqueEvents.length}</div>
            <div class="stat-lbl">Events</div>
          </div>
          <div class="stat-card">
            <div class="stat-val" style="color:var(--accent-green);">${uniqueProps.length}</div>
            <div class="stat-lbl">Properties</div>
          </div>
          <div class="stat-card">
            <div class="stat-val" style="color:var(--accent-blue);">${minSdk}+</div>
            <div class="stat-lbl">Min Android</div>
          </div>
          <div class="stat-card">
            <div class="stat-val" style="color:#a855f7;">100%</div>
            <div class="stat-lbl">Self-Contained</div>
          </div>
        </div>
      </section>

      ${compName.includes('Map') ? `
      <!-- Complete Google Maps API Setup & Key Generation Master Guide -->
      <section id="apiguide" class="api-guide-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem;">
          <div>
            <span class="hero-tag" style="background:rgba(56,189,248,0.2); color:#38bdf8; margin-bottom:0.6rem; display:inline-block;">🔑 Google Cloud Official Integration</span>
            <h2 class="section-title" style="border:none; margin:0 0 0.5rem 0; color:#fff;"><span>🗺️</span> Google Maps API Setup & 1-Click Direct Links</h2>
            <p style="font-size:0.95rem; color:var(--text-muted); max-width:760px; margin:0;">
              Click any direct link below to jump straight to your Google Cloud Console where you can create your API Key, enable necessary APIs, and integrate it into Kodular or App Inventor.
            </p>
          </div>
          <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" class="direct-link-btn" style="padding:0.75rem 1.4rem; font-size:0.95rem;">
            <span>🚀</span> <span>Open Google Cloud Credentials Console</span>
          </a>
        </div>

        <div class="api-actions-grid">
          <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" class="api-action-btn">
            <div class="btn-left"><span style="font-size:1.4rem;">🔑</span><div><div style="color:#fff;">Create API Key</div><div style="font-size:0.78rem; color:var(--text-muted);">Direct Credentials Generator</div></div></div>
            <span class="btn-arrow">➔</span>
          </a>
          <a href="https://console.cloud.google.com/apis/library/maps-backend.googleapis.com" target="_blank" rel="noopener noreferrer" class="api-action-btn">
            <div class="btn-left"><span style="font-size:1.4rem;">🗺️</span><div><div style="color:#fff;">Enable Maps JavaScript API</div><div style="font-size:0.78rem; color:var(--text-muted);">Core WebGL 60FPS Map Engine</div></div></div>
            <span class="btn-arrow">➔</span>
          </a>
          <a href="https://console.cloud.google.com/apis/library/directions-backend.googleapis.com" target="_blank" rel="noopener noreferrer" class="api-action-btn">
            <div class="btn-left"><span style="font-size:1.4rem;">🚗</span><div><div style="color:#fff;">Enable Directions API</div><div style="font-size:0.78rem; color:var(--text-muted);">Turn-by-Turn Routes & Navigation</div></div></div>
            <span class="btn-arrow">➔</span>
          </a>
          <a href="https://console.cloud.google.com/apis/library/geocoding-backend.googleapis.com" target="_blank" rel="noopener noreferrer" class="api-action-btn">
            <div class="btn-left"><span style="font-size:1.4rem;">📍</span><div><div style="color:#fff;">Enable Geocoding API</div><div style="font-size:0.78rem; color:var(--text-muted);">Lat/Lng & Address Conversion</div></div></div>
            <span class="btn-arrow">➔</span>
          </a>
          <a href="https://console.cloud.google.com/apis/library/street-view-image-backend.googleapis.com" target="_blank" rel="noopener noreferrer" class="api-action-btn">
            <div class="btn-left"><span style="font-size:1.4rem;">📷</span><div><div style="color:#fff;">Enable Street View API</div><div style="font-size:0.78rem; color:var(--text-muted);">360° Panorama StreetView</div></div></div>
            <span class="btn-arrow">➔</span>
          </a>
          <a href="https://console.cloud.google.com/billing" target="_blank" rel="noopener noreferrer" class="api-action-btn">
            <div class="btn-left"><span style="font-size:1.4rem;">💳</span><div><div style="color:#fff;">Google Cloud Billing Console</div><div style="font-size:0.78rem; color:var(--text-muted);">$200 Free Monthly Credit Setup</div></div></div>
            <span class="btn-arrow">➔</span>
          </a>
        </div>
      </section>
      ` : ''}

      ${compName.includes('Business') || compName.includes('Place') ? `
      <!-- Complete Google Places API Setup Guide -->
      <section id="apiguide" class="api-guide-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem;">
          <div>
            <span class="hero-tag" style="background:rgba(16,185,129,0.2); color:#10b981; margin-bottom:0.6rem; display:inline-block;">🏢 Official Google Places API Engine</span>
            <h2 class="section-title" style="border:none; margin:0 0 0.5rem 0; color:#fff;"><span>🏢</span> Google Places API Setup & 1-Click Direct Links</h2>
            <p style="font-size:0.95rem; color:var(--text-muted); max-width:760px; margin:0;">
              GoogleBusinessFinder connects directly to Google Cloud Places API for 100% authentic real-time business names, ratings, phone numbers, and coordinates.
            </p>
          </div>
          <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" class="direct-link-btn" style="padding:0.75rem 1.4rem; font-size:0.95rem;">
            <span>🚀</span> <span>Open Google Cloud Credentials Console</span>
          </a>
        </div>

        <div class="api-actions-grid">
          <a href="https://console.cloud.google.com/apis/library/places-backend.googleapis.com" target="_blank" rel="noopener noreferrer" class="api-action-btn">
            <div class="btn-left"><span style="font-size:1.4rem;">🏢</span><div><div style="color:#fff;">Enable Places API (Classic)</div><div style="font-size:0.78rem; color:var(--text-muted);">Text Search & Nearby Search</div></div></div>
            <span class="btn-arrow">➔</span>
          </a>
          <a href="https://console.cloud.google.com/apis/library/places.googleapis.com" target="_blank" rel="noopener noreferrer" class="api-action-btn">
            <div class="btn-left"><span style="font-size:1.4rem;">✨</span><div><div style="color:#fff;">Enable Places API (New)</div><div style="font-size:0.78rem; color:var(--text-muted);">Modern Enterprise Places Engine</div></div></div>
            <span class="btn-arrow">➔</span>
          </a>
          <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" class="api-action-btn">
            <div class="btn-left"><span style="font-size:1.4rem;">🔑</span><div><div style="color:#fff;">Create / Edit API Key</div><div style="font-size:0.78rem; color:var(--text-muted);">Direct Credentials Generator</div></div></div>
            <span class="btn-arrow">➔</span>
          </a>
          <a href="https://console.cloud.google.com/billing" target="_blank" rel="noopener noreferrer" class="api-action-btn">
            <div class="btn-left"><span style="font-size:1.4rem;">💳</span><div><div style="color:#fff;">Google Cloud Billing Console</div><div style="font-size:0.78rem; color:var(--text-muted);">$200 Free Monthly Credit Link</div></div></div>
            <span class="btn-arrow">➔</span>
          </a>
        </div>

        <!-- Critical Notice About Referrer Restrictions -->
        <div style="background:rgba(239, 68, 68, 0.12); border:1px solid rgba(239, 68, 68, 0.4); border-radius:10px; padding:1.2rem; margin-top:1.2rem;">
          <h4 style="color:#f87171; margin:0 0 0.4rem 0; font-size:1rem; display:flex; align-items:center; gap:0.5rem;">
            <span>⚠️</span> اہم ترین سیٹنگ (Fix): Google Cloud میں Application Restrictions کو "None" پر سیٹ کریں!
          </h4>
          <p style="color:#fca5a5; font-size:0.88rem; margin:0 0 0.5rem 0; line-height:1.5;">
            اگر آپ نے Google Cloud Console میں API Key پر <strong>Website (HTTP referrers)</strong> کی پابندی لگائی ہوئی ہے تو گوگل کی طرف سے ریکویسٹ بلاک ہو جاتی ہے اور لسٹ خالی (0) آتی ہے۔
          </p>
          <p style="color:#fff; font-size:0.85rem; margin:0;">
            <strong>طریقہ:</strong> <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" style="color:#38bdf8; text-decoration:underline; font-weight:bold;">Google Cloud Credentials Console</a> کھولیں &gt; اپنی API Key پر کلک کریں &gt; <strong>Set application restrictions</strong> کو <strong>"None"</strong> منتخب کریں &gt; Save کریں!
          </p>
        </div>
      </section>
      ` : ''}

      <!-- Step-by-Step Quick Start Guide -->
      <section id="quickstart" style="margin-bottom: 2.5rem;">
        <h2 class="section-title"><span>🚀</span> Quick Start: How to Use in Your App</h2>
        <div class="steps-container">
          <div class="step-card">
            <div class="step-num">1</div>
            <div class="step-icon">📥</div>
            <div class="step-title">Import AIX</div>
            <div class="step-text">Open Kodular, App Inventor, or Niotron. In the left <strong>Palette</strong>, go to <strong>Extension</strong> &gt; click <strong>Import extension</strong> &gt; upload your <code>${compName}.aix</code> file.</div>
          </div>
          <div class="step-card">
            <div class="step-num">2</div>
            <div class="step-icon">👆</div>
            <div class="step-title">Drop on Screen</div>
            <div class="step-text">Drag <strong>${compName}</strong> onto <strong>Screen1</strong> viewer. ${compNonVisible ? 'It will sit in the <em>Non-visible components</em> bar below.' : 'It will appear inside your viewer layout.'}</div>
          </div>
          <div class="step-card">
            <div class="step-num">3</div>
            <div class="step-icon">⚙️</div>
            <div class="step-title">Set Properties</div>
            <div class="step-text">Select the component in the <strong>Components list</strong>. In the right-hand <strong>Properties panel</strong>, configure your preferred settings.</div>
          </div>
          <div class="step-card">
            <div class="step-num">4</div>
            <div class="step-icon">🧩</div>
            <div class="step-title">Connect Blocks</div>
            <div class="step-text">Switch to <strong>Blocks</strong> editor. Click <strong>${compName}1</strong> to connect all purple Methods, gold Events, and green Properties documented below.</div>
          </div>
        </div>
      </section>

      <!-- Security & Activation System Guide -->
      <section id="security" class="security-guide-card">
        <h2 class="section-title" style="border:none; margin-bottom: 0.5rem; color:#fff;"><span>🛡️</span> Security & One-Time Activation System</h2>
        <p style="font-size: 0.95rem; color: var(--text-muted); margin-bottom: 1rem;">
          This extension features a tamper-proof registration system that protects your mobile applications.
        </p>

        <div class="security-steps">
          <div class="security-step">
            <span class="sec-badge sec-badge-free">🧪 Live Companion Testing</span>
            <h4 style="margin-bottom:0.4rem; color:#fff;">100% Free & Unrestricted</h4>
            <p style="font-size:0.85rem; color:var(--text-muted);">
              When testing via Kodular Live Companion, security check is automatically approved. Zero alerts, zero popups, and zero interruptions during app development!
            </p>
          </div>

          <div class="security-step">
            <span class="sec-badge sec-badge-secure">🔒 Installed APK Security</span>
            <h4 style="margin-bottom:0.4rem; color:#fff;">1-Time Silent Verification</h4>
            <p style="font-size:0.85rem; color:var(--text-muted);">
              In compiled APKs, call <code>StartSecurityCheck(email, itemId)</code> in <code>Screen1.Initialize</code>. Once verified, credentials cache locally in encrypted storage and never check the server again while the APK is installed!
            </p>
          </div>
        </div>

        <div style="margin-top:1.2rem; display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center;">
          <a href="https://wa.me/923449490070" target="_blank" class="btn-nav btn-whatsapp" style="font-size:0.85rem;">
            <span>💬</span> <span>Get Free Activation / WhatsApp Support</span>
          </a>
          <a href="https://aixhub.store" target="_blank" class="btn-nav" style="font-size:0.85rem;">
            <span>🌐</span> <span>Official Store: aixhub.store</span>
          </a>
        </div>
      </section>

      <!-- Specifications & Architecture -->
      <section id="permissions" class="specs-card">
        <h2 class="section-title" style="border: none; margin-bottom: 0.5rem;"><span>📦</span> Specifications & Architecture</h2>

        <div class="spec-badge-box">
          <div class="spec-badge-icon">✅</div>
          <div>
            <div class="spec-badge-text">100% Self-Contained Extension Package</div>
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.2rem;">All runtime classes and rendering assets are compiled directly into the .aix file. No extra libraries, SDK downloads, or external Gradle configurations needed.</div>
          </div>
        </div>

        <div>
          <strong style="font-size: 0.9rem; color: var(--text-muted);">Android Manifest Permissions:</strong>
          ${permArray.length > 0 ? `
            <div class="spec-list">
              ${permArray.map(p => `<span class="spec-item"><span style="color:var(--accent-gold);">🔑</span> ${p}</span>`).join('')}
            </div>
          ` : '<p style="font-size: 0.85rem; color: var(--accent-green); margin-top: 0.4rem;">✨ Standard Android runtime permissions.</p>'}
        </div>
      </section>

      <!-- Live Search & Filter Bar -->
      <div class="filter-toolbar">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input type="text" id="blockSearch" class="search-input" placeholder="Search methods, events, properties..." onkeyup="filterBlocks()">
        </div>
        <div class="filter-chips">
          <button class="filter-chip active" onclick="setBlockFilter('all', this)">All (${uniqueMethods.length + uniqueEvents.length + uniqueProps.length})</button>
          <button class="filter-chip" onclick="setBlockFilter('method', this)">Methods (${uniqueMethods.length})</button>
          <button class="filter-chip" onclick="setBlockFilter('event', this)">Events (${uniqueEvents.length})</button>
          <button class="filter-chip" onclick="setBlockFilter('property', this)">Properties (${uniqueProps.length})</button>
        </div>
      </div>

      <!-- Methods Section (@SimpleFunction) -->
      <section id="methods" style="margin-bottom: 2.5rem;">
        <h2 class="section-title"><span>⚙️</span> Methods (${uniqueMethods.length})</h2>
        ${uniqueMethods.length === 0 ? '<p class="text-muted">No methods defined.</p>' : ''}
        ${uniqueMethods.map(m => {
          const retType = m.returnType || 'void';
          const paramList = Array.isArray(m.params) ? m.params : [];
          return `
            <div class="block-card block-item" data-type="method" data-name="${m.name.toLowerCase()}" data-desc="${(m.description || '').toLowerCase()}">
              <div class="block-header">
                <div>
                  <div class="ai-block-method">
                    <span class="block-tag">call</span>
                    <span>${compName}1.${m.name}</span>
                    ${paramList.map(p => `<span class="param-pill">${p.name}</span>`).join('')}
                    ${retType !== 'void' ? `<span class="param-pill" style="background:#0284c7; color:#fff;">returns: ${retType}</span>` : ''}
                  </div>
                </div>
                <div class="block-meta">
                  <span class="type-badge">${retType}</span>
                </div>
              </div>
              <div class="block-desc">${formatDesc(m.description)}</div>
              ${paramList.length > 0 ? `
                <table class="param-table">
                  <thead>
                    <tr><th>Parameter</th><th>Type</th><th>What to put in this socket (کیا ایڈ کرنا ہے؟) & Examples</th></tr>
                  </thead>
                  <tbody>
                    ${paramList.map(p => `
                      <tr>
                        <td><strong>${p.name}</strong></td>
                        <td><span class="type-badge">${p.type || 'text'}</span></td>
                        <td>${getParamDoc(p.name, m.name)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : ''}
            </div>
          `;
        }).join('')}
      </section>

      <!-- Events Section (@SimpleEvent) -->
      <section id="events" style="margin-bottom: 2.5rem;">
        <h2 class="section-title"><span>⚡</span> Events (${uniqueEvents.length})</h2>
        ${uniqueEvents.length === 0 ? '<p class="text-muted">No events defined.</p>' : ''}
        ${uniqueEvents.map(e => {
          const paramList = Array.isArray(e.params) ? e.params : [];
          return `
            <div class="block-card block-item" data-type="event" data-name="${e.name.toLowerCase()}" data-desc="${(e.description || '').toLowerCase()}">
              <div class="block-header">
                <div>
                  <div class="ai-block-event">
                    <span class="param-pill" style="background:rgba(0,0,0,0.35);">when</span>
                    <span>${compName}1.${e.name}</span>
                    ${paramList.map(p => `<span class="param-pill">${p.name}</span>`).join('')}
                    <span class="param-pill" style="background:rgba(0,0,0,0.35);">do</span>
                  </div>
                </div>
                <div class="block-meta">Event Trigger</div>
              </div>
              <div class="block-desc">${formatDesc(e.description)}</div>
              ${paramList.length > 0 ? `
                <table class="param-table">
                  <thead>
                    <tr><th>Event Parameter</th><th>Type</th><th>Details</th></tr>
                  </thead>
                  <tbody>
                    ${paramList.map(p => `
                      <tr>
                        <td><strong>${p.name}</strong></td>
                        <td><span class="type-badge">${p.type || 'text'}</span></td>
                        <td>Dispatched when <code>${e.name}</code> is triggered</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : ''}
            </div>
          `;
        }).join('')}
      </section>

      <!-- Properties Section (@SimpleProperty & @DesignerProperty) -->
      <section id="properties" style="margin-bottom: 2.5rem;">
        <h2 class="section-title"><span>🏷️</span> Properties (${uniqueProps.length})</h2>
        ${uniqueProps.length === 0 ? '<p class="text-muted">No properties defined.</p>' : ''}
        ${uniqueProps.map(p => {
          const rw = p.rw || 'read-write';
          return `
            <div class="block-card block-item" data-type="property" data-name="${p.name.toLowerCase()}" data-desc="${(p.description || '').toLowerCase()}">
              <div class="block-header">
                <div>
                  <div class="ai-block-prop">
                    <span>${compName}1.${p.name}</span>
                    <span class="param-pill" style="background:rgba(0,0,0,0.3); text-transform: uppercase;">${rw}</span>
                  </div>
                </div>
                <div class="block-meta">
                  <span class="type-badge">${p.type || 'text'}</span>
                </div>
              </div>
              <div class="block-desc">${formatDesc(p.description)}</div>
            </div>
          `;
        }).join('')}
      </section>

    </main>
  </div>

  <!-- Footer -->
  <footer>
    <p>Created by <strong>Abid Ali Bhatti</strong> • AIX Hub Studio Pro 2027</p>
    <p style="margin-top: 0.5rem; font-size: 0.78rem;">Official Website: <a href="https://aixhub.store" target="_blank">https://aixhub.store</a> • WhatsApp Support: <a href="https://wa.me/923449490070" target="_blank">+923449490070</a></p>
  </footer>

  <script>
    // Theme Toggle Functionality
    const themeBtn = document.getElementById('btnToggleTheme');
    const themeIcon = document.getElementById('themeIcon');
    const themeText = document.getElementById('themeText');
    const savedTheme = localStorage.getItem('aix_guide_theme') || 'dark';

    function setTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('aix_guide_theme', theme);
      if (theme === 'light') {
        themeIcon.textContent = '🌙';
        themeText.textContent = 'Dark';
      } else {
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Light';
      }
    }
    setTheme(savedTheme);

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme');
        setTheme(cur === 'dark' ? 'light' : 'dark');
      });
    }

    // Filter Blocks
    let currentFilterType = 'all';

    function setBlockFilter(type, btn) {
      currentFilterType = type;
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      filterBlocks();
    }

    function filterBlocks() {
      const q = (document.getElementById('blockSearch').value || '').toLowerCase().trim();
      const items = document.querySelectorAll('.block-item');

      items.forEach(el => {
        const type = el.getAttribute('data-type');
        const name = el.getAttribute('data-name') || '';
        const desc = el.getAttribute('data-desc') || '';

        const matchesType = (currentFilterType === 'all' || type === currentFilterType);
        const matchesQuery = (!q || name.includes(q) || desc.includes(q));

        if (matchesType && matchesQuery) {
          el.style.display = 'block';
        } else {
          el.style.display = 'none';
        }
      });
    }

    // Copy to clipboard helper
    function copyToClipboard(text) {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
          alert('Copied to clipboard: ' + text);
        });
      } else {
        prompt('Copy:', text);
      }
    }
  </script>
</body>
</html>`;
  }
}

module.exports = GuideGenerator;
