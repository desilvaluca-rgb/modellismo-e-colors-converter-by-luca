/**
 * ModelColor Pro — Brand Color Catalog Tables
 * Builds dedicated per-brand color tables for every brand & standard in the dropdown
 * showing color swatch, Italian + original name, and the manufacturer's code/number
 * (e.g. Humbrol Bianco Opaco -> n° 34).
 */

(function () {
  // Exact Italian translations for common and iconic modeling color names
  const EXACT_IT_NAMES = {
    'flat black': 'Nero Opaco',
    'black gloss': 'Nero Lucido',
    'cream white': 'Bianco Crema',
    'white grey': 'Grigio Bianco',
    'flat white': 'Bianco Opaco',
    'white gloss': 'Bianco Lucido',
    'white silk matt': 'Bianco Satinato',
    'insignia white': 'Bianco Insignia (Lucido)',
    'off white': 'Bianco Sporco / Avorio Chiaro',
    'signal red': 'Rosso Segnale',
    'red': 'Rosso',
    'ferrari red gloss': 'Rosso Ferrari Lucido',
    'purple red silk matt': 'Rosso Porpora Satinato',
    'luminous red silk matt': 'Rosso Fluorescente Satinato',
    'yellow': 'Giallo',
    'maize yellow': 'Giallo Mais',
    'lufthansa yellow silk matt': 'Giallo Lufthansa Satinato',
    'luminous yellow silk matt': 'Giallo Fluorescente Satinato',
    'orange': 'Arancione',
    'leuchtorange – luminous orange': 'Arancione Fluorescente',
    'pure blue': 'Blu Puro',
    'blue': 'Blu',
    'blue matt': 'Blu Opaco',
    'light blue': 'Azzurro / Blu Chiaro',
    'light blue gloss': 'Blu Chiaro Lucido',
    'light sky blue': 'Azzurro Cielo Chiaro',
    'ultramarine blue gloss': 'Blu Oltremare Lucido',
    'night blue gloss': 'Blu Notte Lucido',
    'lufthansa blue silk matt': 'Blu Lufthansa Satinato',
    'pale blue': 'Blu Pallido',
    'pure green': 'Verde Puro',
    'green': 'Verde',
    'dark green': 'Verde Scuro',
    'dark green silk matt': 'Verde Scuro Satinato',
    'light green matt': 'Verde Chiaro Opaco',
    'emerald green gloss': 'Verde Smeraldo Lucido',
    'moss green gloss': 'Verde Muschio Lucido',
    'fern green silk matt': 'Verde Felce Satinato',
    'leaf green silk matt': 'Verde Foglia Satinato',
    'patina green silk matt': 'Verde Patina Satinato',
    'sea green matt': 'Verde Mare Opaco',
    'forest green': 'Verde Foresta',
    'interior green': 'Verde Interni',
    'field green': 'Verde Campo',
    'pale green': 'Verde Pallido',
    'dull dark green': 'Verde Scuro Opaco',
    'bronze green': 'Verde Bronzo',
    'olive drab': 'Verde Oliva Drab',
    'olive drab faded': 'Verde Oliva Drab Sbiadito',
    'dark olive drab 41': 'Verde Oliva Drab Scuro 41',
    'olive grey matt': 'Grigio Oliva Opaco',
    'buff': 'Beige Sabbia (Buff)',
    'beige matt': 'Beige Opaco',
    'pale sand': 'Sabbia Pallida',
    'sand': 'Sabbia',
    'desert sand': 'Sabbia Deserto',
    'tan': 'Sabbia Cuoio (Tan)',
    'dark tan': 'Sabbia Scura (Dark Tan)',
    'radome tan': 'Beige Radome',
    'deck tan': 'Beige Ponte Nave',
    'ochre': 'Ocra',
    'khaki matt': 'Kaki Opaco',
    'brown': 'Marrone',
    'brown matt': 'Marrone Opaco',
    'brown silk matt': 'Marrone Satinato',
    'mud brown gloss': 'Marrone Fango Lucido',
    'earth brown matt': 'Marrone Terra Opaco',
    'africa brown matt': 'Marrone Africa Opaco',
    'wood brown silk matt': 'Marrone Legno Satinato',
    'rust matt': 'Ruggine Opaco',
    'flesh matt': 'Incarnato / Carne Opaco',
    'grey': 'Grigio',
    'pale grey': 'Grigio Pallido',
    'light grey': 'Grigio Chiaro',
    'medium grey': 'Grigio Medio',
    'dark gull grey': 'Grigio Gabbiano Scuro',
    'light gull grey': 'Grigio Gabbiano Chiaro',
    'dark ghost grey': 'Grigio Fantasma Scuro',
    'light ghost grey': 'Grigio Fantasma Chiaro',
    'light sea grey': 'Grigio Mare Chiaro',
    'camouflage grey': 'Grigio Mimetico',
    'medium gunship grey': 'Grigio Gunship Medio',
    'granite grey matt': 'Grigio Granito Opaco',
    'greyish blue matt': 'Grigio-Blu Opaco',
    'rubber black': 'Nero Gomma / Pneumatici',
    'gun metal (metallic)': 'Canna di Fucile Metallizzato',
    'aluminium (metallic)': 'Alluminio Metallizzato',
    'silver metallic': 'Argento Metallizzato',
    'brass metallic': 'Ottone Metallizzato',
    'copper metallic': 'Rame Metallizzato',
    'gold metallic': 'Oro Metallizzato',
    'bronze metallic': 'Bronzo Metallizzato',
    'sea blue': 'Blu Mare',
    'dark sea blue': 'Blu Mare Scuro',
    'intermediate blue': 'Blu Intermedio',
    'air superiority blue': 'Blu Superiorità Aerea',
    'duck egg blue': 'Azzurro Uovo d\'Anatra',
    'zinc chromate yellow': 'Giallo Cromato di Zinco (Primer)',
    'flat varnish': 'Trasparente Opaco (Vernice)',
    'satin varnish': 'Trasparente Satinato (Vernice)',
    'gloss varnish': 'Trasparente Lucido (Vernice)',
    'clear red': 'Rosso Trasparente',
    'clear blue': 'Blu Trasparente',
    'clear green': 'Verde Trasparente',
    'clear orange': 'Arancione Trasparente',
    'clear yellow': 'Giallo Trasparente',
    'clear smoke': 'Fumo Trasparente',
    'elfenbein – ivory': 'Avorio (Elfenbein)',
    'olivgrün – olive green': 'Verde Oliva (Olivgrün)',
    'feldgray – field grey': 'Grigio Campo (Feldgrau)',
    'grün – green': 'Verde (Grün)',
    'dunkelgrün – dark green': 'Verde Scuro (Dunkelgrün)',
    'marinegrau – navy grey': 'Grigio Marina (Marinegrau)',
    'grau – grey': 'Grigio (Grau)',
    'graugrün – grey green': 'Grigio Verde (Graugrün)',
    'hellgrau – light grey': 'Grigio Chiaro (Hellgrau)',
    'blaugrau – blue grey': 'Grigio Blu (Blaugrau)',
    'dunkelbraun – dark brown': 'Marrone Scuro (Dunkelbraun)',
    'dunkelgrau – dark grey': 'Grigio Scuro Panzer (Dunkelgrau)',
    'dunkelgelb – dark yellow': 'Giallo Scuro Panzer (Dunkelgelb)',
    'dunkelgelb nach muster': 'Giallo Scuro Campione (Dunkelgelb)',
    'dunkelgelb ausgabe 1944 – dark yellow 1944 variant': 'Giallo Scuro 1944 (Dunkelgelb)',
    'dunkelgelb – dark yellow (variation)': 'Giallo Scuro Variante (Dunkelgelb)',
    'gelbraun – yellow brown': 'Marrone Giallastro (Gelbraun)',
    'erdgelb – earth yellow': 'Giallo Terra (Erdgelb)',
    'braun – brown': 'Marrone (Braun)',
    'rot (rotbraun) – red (red brown)': 'Rosso Bruno (Rotbraun)',
    'rotbraun – red brown': 'Marrone Rossastro (Rotbraun)',
    'silbergrau – silver grey': 'Grigio Argento (Silbergrau)',
    'grüngrau – green grey': 'Grigio Verde (Grüngrau)',
    'basaltgrau – basalt grey': 'Grigio Basalto (Basaltgrau)',
    'steingrau – stone grey': 'Grigio Pietra (Steingrau)',
    'lichtgrau – light grey': 'Grigio Chiaro (Lichtgrau)',
    'staubgrau – dusty grey': 'Grigio Polvere (Staubgrau)',
    'quarzgrau – quartz grey': 'Grigio Quarzo (Quarzgrau)',
    'seidengrau – silk grey': 'Grigio Seta (Seidengrau)',
    'olivbraun – olive brown': 'Marrone Oliva (Olivbraun)',
    'schwarzgrau – black grey': 'Grigio Nero (Schwarzgrau)',
    'nato green': 'Verde NATO',
    'nato brown': 'Marrone NATO',
    'nato black': 'Nero NATO',
    'field drab': 'Marrone Campo (Field Drab)',
    'raf dark green': 'Verde Scuro RAF',
    'raf dark earth': 'Terra Scura RAF',
    'raf ocean grey': 'Grigio Oceano RAF',
    'raf medium sea grey': 'Grigio Mare Medio RAF',
    'raf sky': 'Cielo RAF (Sky)',
    'raf azure blue': 'Blu Azzurro RAF',
    'raf middle stone': 'Pietra Media RAF',
    'raf cockpit grey-green': 'Grigio-Verde Abitacolo RAF',
    'raf dark slate grey': 'Grigio Ardesia Scuro RAF',
    'raf extra dark sea grey': 'Grigio Mare Extra Scuro RAF',
    'raf dark sea grey': 'Grigio Mare Scuro RAF',
    'raf pru blue': 'Blu Ricognizione RAF (PRU Blue)',
    'raf light aircraft grey': 'Grigio Velivoli Chiaro RAF',
    'raf camouflage (barley) grey': 'Grigio Mimetico RAF (Barley)',
    'raf dark camouflage grey': 'Grigio Mimetico Scuro RAF',
    'raf camouflage beige (hemp)': 'Beige Mimetico RAF (Hemp)',
    'raf sky grey': 'Grigio Cielo RAF',
    'russian cockpit turquoise': 'Turchese Abitacolo Russo'
  };

  // Clean redundant "Revell 04 " prefix from REVELL_EXTRA_CATALOG names
  function cleanBaseName(rawName) {
    return String(rawName || '').replace(/^Revell\s+\d+\s+/i, '').trim();
  }

  // Fallback phrase-level translator for specialized/historical names
  function translateColorNameIt(rawName) {
    const cleaned = cleanBaseName(rawName);
    if (!cleaned) return '';
    const key = cleaned.toLowerCase();
    if (EXACT_IT_NAMES[key]) return EXACT_IT_NAMES[key];

    // Special RLM descriptions
    if (/^rlm\s*02/i.test(cleaned)) return cleaned.replace(/RLM-Grau/i, 'Grigio RLM');
    if (/^rlm\s*04$/i.test(cleaned)) return 'RLM 04 Giallo';
    if (/^rlm\s*61$/i.test(cleaned)) return 'RLM 61 Marrone Scuro';
    if (/^rlm\s*62$/i.test(cleaned)) return 'RLM 62 Verde';
    if (/^rlm\s*63$/i.test(cleaned)) return 'RLM 63 Grigio Chiaro';
    if (/^rlm\s*65/i.test(cleaned)) return cleaned.replace(/^RLM\s*65/i, 'RLM 65 Azzurro Chiaro');
    if (/^rlm\s*66/i.test(cleaned)) return cleaned.replace(/^RLM\s*66/i, 'RLM 66 Grigio Nero');
    if (/^rlm\s*70$/i.test(cleaned)) return 'RLM 70 Verde Nero';
    if (/^rlm\s*71$/i.test(cleaned)) return 'RLM 71 Verde Scuro';
    if (/^rlm\s*72$/i.test(cleaned)) return 'RLM 72 Verde Marina';
    if (/^rlm\s*73$/i.test(cleaned)) return 'RLM 73 Verde Marina Chiaro';
    if (/^rlm\s*74$/i.test(cleaned)) return 'RLM 74 Grigio Verde';
    if (/^rlm\s*75$/i.test(cleaned)) return 'RLM 75 Grigio Violetto';
    if (/^rlm\s*76/i.test(cleaned)) return cleaned.replace(/^RLM\s*76/i, 'RLM 76 Grigio Azzurro Chiaro');
    if (/^rlm\s*78/i.test(cleaned)) return cleaned.replace(/^RLM\s*78/i, 'RLM 78 Azzurro Chiaro');
    if (/^rlm\s*79/i.test(cleaned)) return cleaned.replace(/^RLM\s*79/i, 'RLM 79 Giallo Sabbia');
    if (/^rlm\s*80$/i.test(cleaned)) return 'RLM 80 Verde Oliva';
    if (/^rlm\s*81/i.test(cleaned)) return cleaned.replace(/^RLM\s*81/i, 'RLM 81 Marrone Violetto');
    if (/^rlm\s*82$/i.test(cleaned)) return 'RLM 82 Verde Chiaro';
    if (/^rlm\s*83$/i.test(cleaned)) return 'RLM 83 Verde Scuro';

    // Word/phrase replacement fallback
    const replacements = [
      [/\bExtra Dark\b/gi, 'Extra Scuro'],
      [/\bLight Yellowish Brown\b/gi, 'Marrone Giallastro Chiaro'],
      [/\bLight Purple Brown\b/gi, 'Marrone Violaceo Chiaro'],
      [/\bInterior Yellow Green\b/gi, 'Verde Giallo Interni'],
      [/\bInterior Steel Grey\b/gi, 'Grigio Acciaio Interni'],
      [/\bInterior Green\b/gi, 'Verde Interni'],
      [/\bBlue Grey\b/gi, 'Grigio Blu'],
      [/\bBlue-Grey\b/gi, 'Grigio-Blu'],
      [/\bBlue Black\b/gi, 'Nero Blu'],
      [/\bBlue Green\b/gi, 'Verde Blu'],
      [/\bYellow Green\b/gi, 'Verde Giallo'],
      [/\bGrey Green\b/gi, 'Grigio Verde'],
      [/\bDeep Green Black\b/gi, 'Verde Nero Profondo'],
      [/\bGreen Black\b/gi, 'Verde Nero'],
      [/\bDark Olive Green\b/gi, 'Verde Oliva Scuro'],
      [/\bDark Olive Drab\b/gi, 'Verde Oliva Drab Scuro'],
      [/\bOlive Drab\b/gi, 'Verde Oliva Drab'],
      [/\bOlive Green\b/gi, 'Verde Oliva'],
      [/\bOlive Brown\b/gi, 'Marrone Oliva'],
      [/\bDesert Yellow\b/gi, 'Giallo Deserto'],
      [/\bDesert Sand\b/gi, 'Sabbia Deserto'],
      [/\bDesert Grey\b/gi, 'Grigio Deserto'],
      [/\bDesert Pink\b/gi, 'Rosa Deserto'],
      [/\bSand Yellow\b/gi, 'Giallo Sabbia'],
      [/\bSand Grey\b/gi, 'Grigio Sabbia'],
      [/\bSand Brown\b/gi, 'Marrone Sabbia'],
      [/\bEarth Brown\b/gi, 'Marrone Terra'],
      [/\bEarth Yellow\b/gi, 'Giallo Terra'],
      [/\bEarth Red\b/gi, 'Rosso Terra'],
      [/\bLight Stone\b/gi, 'Pietra Chiara'],
      [/\bPortland Stone\b/gi, 'Pietra Portland'],
      [/\bLight Mud\b/gi, 'Fango Chiaro'],
      [/\bSilver Grey\b/gi, 'Grigio Argento'],
      [/\bNeutral Grey\b/gi, 'Grigio Neutro'],
      [/\bAmber Grey\b/gi, 'Grigio Ambra'],
      [/\bDark Grey\b/gi, 'Grigio Scuro'],
      [/\bLight Grey\b/gi, 'Grigio Chiaro'],
      [/\bMedium Grey\b/gi, 'Grigio Medio'],
      [/\bDark Brown\b/gi, 'Marrone Scuro'],
      [/\bLight Brown\b/gi, 'Marrone Chiaro'],
      [/\bDark Green\b/gi, 'Verde Scuro'],
      [/\bLight Green\b/gi, 'Verde Chiaro'],
      [/\bMedium Green\b/gi, 'Verde Medio'],
      [/\bLight Blue\b/gi, 'Azzurro Chiaro'],
      [/\bLight Olive\b/gi, 'Oliva Chiaro'],
      [/\bGreyish Yellow\b/gi, 'Giallo Grigiastro'],
      [/\bDull Sand\b/gi, 'Sabbia Opaca'],
      [/\bDry Grass Colour\b/gi, 'Colore Erba Secca'],
      [/\bTea Colour\b/gi, 'Colore Tè'],
      [/\bProtective\b/gi, 'Protettivo'],
      [/\bKhaki Green\b/gi, 'Verde Kaki'],
      [/\bSlate\b/gi, 'Ardesia'],
      [/\bWhite\b/gi, 'Bianco'],
      [/\bBlack\b/gi, 'Nero'],
      [/\bGrey\b/gi, 'Grigio'],
      [/\bGreen\b/gi, 'Verde'],
      [/\bBrown\b/gi, 'Marrone'],
      [/\bBlue\b/gi, 'Blu'],
      [/\bYellow\b/gi, 'Giallo'],
      [/\bRed\b/gi, 'Rosso'],
      [/\bSand\b/gi, 'Sabbia'],
      [/\bTan\b/gi, 'Beige Tan'],
      [/\bSilk Matt\b/gi, 'Satinato'],
      [/\bGloss\b/gi, 'Lucido'],
      [/\bMatt\b/gi, 'Opaco'],
      [/\bFlat\b/gi, 'Opaco'],
      [/\bMetallic\b/gi, 'Metallizzato']
    ];

    let out = cleaned;
    for (const [regex, rep] of replacements) {
      out = out.replace(regex, rep);
    }
    return out;
  }

  window.cleanColorBaseName = cleanBaseName;
  window.translateColorNameIt = translateColorNameIt;

  // All selectable brands & standards matching the #brand-select dropdown
  const CATALOG_GROUPS = [
    {
      group: 'Smalti (Enamels)',
      badgeClass: 'enamel',
      items: [
        { key: 'humbrol', label: 'Humbrol', sub: 'Smalto / Enamel', numericPrefix: 'n° ' },
        { key: 'revell', label: 'Revell Enamel', sub: 'Email Color — Smalto', numericPrefix: 'n° ' },
        { key: 'modelMasterEnamel', label: 'Model Master Enamel', sub: 'Serie 15xx–27xx', numericPrefix: 'n° ' }
      ]
    },
    {
      group: 'Acrilici non ad acqua (Alcol / Lacca)',
      badgeClass: 'alcohol',
      items: [
        { key: 'ak', label: 'AK Real Colors', sub: 'RC — Acrilico Lacca', numericPrefix: '' },
        { key: 'mrPaint', label: 'Mr. Paint (MRP)', sub: 'MRP — Acrilico Lacca', numericPrefix: '' },
        { key: 'tamiya', label: 'Tamiya', sub: 'X / XF — Base Alcolica', numericPrefix: '' },
        { key: 'mrHobby', label: 'Mr. Hobby (GSI)', sub: 'C / H — Lacca / Alcol', numericPrefix: '' }
      ]
    },
    {
      group: 'Acrilici ad acqua (Vinilici)',
      badgeClass: 'water',
      items: [
        { key: 'vallejo', label: 'Vallejo', sub: 'Model Air / Model Color', numericPrefix: '' },
        { key: 'lifecolor', label: 'Lifecolor', sub: 'UA / LC — Base Acqua', numericPrefix: '' },
        { key: 'hataka', label: 'Hataka', sub: 'HTK — Acrilico / Lacca', numericPrefix: '' },
        { key: 'modelMasterAcryl', label: 'Model Master Acryl', sub: 'Serie 46xx–48xx', numericPrefix: 'n° ' }
      ]
    },
    {
      group: 'Standard Militari & Storici',
      badgeClass: 'std',
      items: [
        { key: 'fs', label: 'Federal Standard (FS)', sub: 'FS 595', numericPrefix: '' },
        { key: 'ral', label: 'RAL', sub: 'Standard Tedesco / NATO', numericPrefix: '' },
        { key: 'rlm', label: 'RLM Luftwaffe', sub: 'Storico Aviazione', numericPrefix: '' }
      ]
    }
  ];

  const CATALOG_ITEM_MAP = {};
  CATALOG_GROUPS.forEach(g => {
    g.items.forEach(it => {
      CATALOG_ITEM_MAP[it.key] = { ...it, group: g.group, badgeClass: g.badgeClass };
    });
  });

  function norm(str) {
    return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function compareCodes(a, b) {
    // Extract prefix letters and numeric part for natural sorting (e.g. X-1, X-2, XF-1, XF-2, 5, 11, 33, 34)
    const parse = (code) => {
      const s = String(code || '').trim();
      const m = s.match(/^([A-Za-z\-_]*?)\s*(\d+(?:\.\d+)?)(.*)$/);
      if (m) {
        return { prefix: m[1].toUpperCase(), num: parseFloat(m[2]), rest: m[3] || '', raw: s };
      }
      return { prefix: s.toUpperCase(), num: Number.MAX_SAFE_INTEGER, rest: '', raw: s };
    };
    const pa = parse(a);
    const pb = parse(b);
    if (pa.prefix !== pb.prefix) return pa.prefix.localeCompare(pb.prefix);
    if (pa.num !== pb.num) return pa.num - pb.num;
    return pa.raw.localeCompare(pb.raw);
  }

  function buildEntriesForBrand(brandKey) {
    const db = window.COLOR_DB || [];
    const byCode = new Map();

    for (const row of db) {
      const rawVal = row[brandKey];
      if (!rawVal) continue;

      const codes = (brandKey === 'fs' || brandKey === 'ral' || brandKey === 'rlm')
        ? [String(rawVal).trim()]
        : String(rawVal).split('/').map(s => s.trim()).filter(Boolean);

      const isSingleExact = codes.length === 1;
      const baseName = cleanBaseName(row.name);
      const nameIt = translateColorNameIt(row.name);
      const std = [row.fs, row.ral, row.rlm].filter(Boolean).join(' / ') || row.standard || '';

      for (const code of codes) {
        const mapKey = code.toLowerCase();
        if (!byCode.has(mapKey)) {
          byCode.set(mapKey, {
            code,
            hex: row.hex,
            primaryNameIt: nameIt,
            primaryNameOrig: baseName,
            namesIt: [nameIt],
            namesOrig: [baseName],
            standards: std ? [std] : [],
            exactPriority: isSingleExact ? 2 : 1,
            fromAk: Boolean(row.ak)
          });
        } else {
          const entry = byCode.get(mapKey);
          // Prefer an entry from an exact (non-slash) mapping or AK base row for the primary swatch/label
          const newPriority = (isSingleExact ? 2 : 1) + (row.ak ? 0.5 : 0);
          const curPriority = entry.exactPriority + (entry.fromAk ? 0.5 : 0);
          if (newPriority > curPriority) {
            entry.hex = row.hex;
            entry.primaryNameIt = nameIt;
            entry.primaryNameOrig = baseName;
            entry.exactPriority = isSingleExact ? 2 : 1;
            entry.fromAk = Boolean(row.ak);
          }
          if (nameIt && !entry.namesIt.some(n => n.toLowerCase() === nameIt.toLowerCase())) {
            entry.namesIt.push(nameIt);
          }
          if (baseName && !entry.namesOrig.some(n => n.toLowerCase() === baseName.toLowerCase())) {
            entry.namesOrig.push(baseName);
          }
          if (std && !entry.standards.includes(std)) {
            entry.standards.push(std);
          }
        }
      }
    }

    return Array.from(byCode.values()).map(e => {
      const otherIt = e.namesIt.filter(n => n.toLowerCase() !== e.primaryNameIt.toLowerCase()).slice(0, 2);
      const otherOrig = e.namesOrig.filter(n => n.toLowerCase() !== e.primaryNameOrig.toLowerCase()).slice(0, 2);
      return {
        code: e.code,
        hex: e.hex,
        nameIt: [e.primaryNameIt, ...otherIt].join(' / '),
        nameOrig: [e.primaryNameOrig, ...otherOrig].join(' / '),
        standard: e.standards.slice(0, 2).join(' • ')
      };
    });
  }

  window.BrandTablesApp = (function () {
    const pillsContainer = document.getElementById('brand-tables-selector');
    const brandHeader = document.getElementById('brand-table-banner');
    const filterInput = document.getElementById('brand-table-filter');
    const clearFilterBtn = document.getElementById('btn-clear-brand-filter');
    const sortCodeBtn = document.getElementById('btn-sort-code');
    const sortNameBtn = document.getElementById('btn-sort-name');
    const countLabel = document.getElementById('brand-table-count');
    const tableBody = document.getElementById('brand-table-body');
    const colCodeHeading = document.getElementById('brand-table-code-heading');

    let activeBrand = 'humbrol';
    let sortBy = 'code'; // 'code' | 'name'
    let cachedEntries = {};

    function getEntries(brandKey) {
      if (!cachedEntries[brandKey]) {
        cachedEntries[brandKey] = buildEntriesForBrand(brandKey);
      }
      return cachedEntries[brandKey];
    }

    function formatDisplayCode(brandKey, code) {
      const cfg = CATALOG_ITEM_MAP[brandKey];
      if (cfg && cfg.numericPrefix && /^\d/.test(code)) {
        return `${cfg.numericPrefix}${code}`;
      }
      return code;
    }

    function renderBrandSelector() {
      if (!pillsContainer) return;
      pillsContainer.innerHTML = CATALOG_GROUPS.map(grp => `
        <div class="brand-group-block">
          <div class="brand-group-title">
            <span class="cat-tag ${grp.badgeClass}">${escapeHtml(grp.group)}</span>
          </div>
          <div class="brand-pills-row">
            ${grp.items.map(it => {
              const cnt = getEntries(it.key).length;
              const isActive = it.key === activeBrand;
              return `
                <button type="button" class="brand-pill-btn${isActive ? ' active' : ''}" data-brand="${it.key}">
                  <span class="bp-name">${escapeHtml(it.label)}</span>
                  <span class="bp-count">${cnt}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `).join('');

      pillsContainer.querySelectorAll('.brand-pill-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          selectBrand(btn.dataset.brand);
        });
      });
    }

    function renderBanner() {
      if (!brandHeader) return;
      const cfg = CATALOG_ITEM_MAP[activeBrand];
      const meta = window.BRAND_META ? window.BRAND_META[activeBrand] : null;
      const entries = getEntries(activeBrand);

      const categoryBadge = meta
        ? `<span class="cat-tag ${cfg.badgeClass}">${escapeHtml(meta.categoryLabel)}</span>`
        : `<span class="cat-tag std">${escapeHtml(cfg.group)}</span>`;

      const thinnerInfo = meta
        ? `<span class="banner-thinner">Diluente: <strong>${escapeHtml(meta.thinner)}</strong></span>`
        : `<span class="banner-thinner">Standard di riferimento storico/militare</span>`;

      const exampleEntry = activeBrand === 'humbrol'
        ? entries.find(e => e.code === '34') || entries[0]
        : entries[0];

      const exampleText = exampleEntry
        ? `Es. <strong>${escapeHtml(cfg.label)} ${escapeHtml(exampleEntry.nameIt.split(' / ')[0])}</strong> → <code>${escapeHtml(formatDisplayCode(activeBrand, exampleEntry.code))}</code>`
        : '';

      brandHeader.innerHTML = `
        <div class="brand-banner-main">
          <div class="brand-banner-title-row">
            <h3>Tabella Colori ${escapeHtml(cfg.label)}</h3>
            ${categoryBadge}
            <span class="stat-pill"><strong>${entries.length}</strong> colori in catalogo</span>
          </div>
          <div class="brand-banner-sub">
            ${thinnerInfo}
            ${exampleText ? `<span class="banner-sep">&bull;</span><span>${exampleText}</span>` : ''}
          </div>
        </div>
      `;

      if (colCodeHeading) {
        colCodeHeading.textContent = cfg.numericPrefix
          ? `N° Colore ${cfg.label}`
          : `Codice ${cfg.label}`;
      }
    }

    function renderTable() {
      if (!tableBody) return;
      const cfg = CATALOG_ITEM_MAP[activeBrand];
      const q = norm(filterInput ? filterInput.value : '');
      const allEntries = getEntries(activeBrand);

      let filtered = allEntries.filter(e => {
        if (!q) return true;
        const dispCode = formatDisplayCode(activeBrand, e.code);
        return (
          norm(e.code).includes(q) ||
          norm(dispCode).includes(q) ||
          norm(e.nameIt).includes(q) ||
          norm(e.nameOrig).includes(q) ||
          norm(e.standard).includes(q)
        );
      });

      filtered = filtered.slice().sort((a, b) => {
        if (sortBy === 'name') {
          const cmp = a.nameIt.localeCompare(b.nameIt, 'it');
          return cmp !== 0 ? cmp : compareCodes(a.code, b.code);
        }
        return compareCodes(a.code, b.code);
      });

      if (countLabel) {
        countLabel.innerHTML = q
          ? `Mostrati <strong>${filtered.length}</strong> di ${allEntries.length} colori per <strong>${escapeHtml(cfg.label)}</strong>`
          : `Elenco completo: <strong>${allEntries.length}</strong> colori <strong>${escapeHtml(cfg.label)}</strong>`;
      }

      if (filtered.length === 0) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="6" class="empty-table-cell">
              Nessun colore trovato per "<strong>${escapeHtml(filterInput.value)}</strong>" nella tabella ${escapeHtml(cfg.label)}.
            </td>
          </tr>
        `;
        return;
      }

      tableBody.innerHTML = filtered.map(e => {
        const displayCode = formatDisplayCode(activeBrand, e.code);
        return `
          <tr data-code="${escapeHtml(e.code)}">
            <td class="col-swatch">
              <span class="swatch-rect" style="background:${e.hex};" title="${e.hex}"></span>
            </td>
            <td class="col-code">
              <span class="brand-code-badge">${escapeHtml(displayCode)}</span>
            </td>
            <td class="col-name-it">
              <strong>${escapeHtml(e.nameIt)}</strong>
            </td>
            <td class="col-name-orig muted">
              ${escapeHtml(e.nameOrig)}
            </td>
            <td class="col-std">
              ${e.standard ? `<code>${escapeHtml(e.standard)}</code>` : '<span class="muted">—</span>'}
            </td>
            <td class="col-actions">
              <button type="button" class="btn btn-primary btn-xs btn-convert-row" data-code="${escapeHtml(e.code)}" title="Cerca tutte le equivalenze nel Convertitore">🔄 Converti</button>
              <button type="button" class="btn btn-ghost btn-xs btn-note-row" data-code="${escapeHtml(e.code)}" data-name="${escapeHtml(e.nameIt)}" data-orig="${escapeHtml(e.nameOrig)}" data-hex="${e.hex}" title="Salva negli Appunti">📝</button>
            </td>
          </tr>
        `;
      }).join('');

      tableBody.querySelectorAll('.btn-convert-row').forEach(btn => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const code = btn.dataset.code;
          if (window.ConverterApp && window.ConverterApp.openConversion) {
            window.ConverterApp.openConversion(activeBrand, code);
          }
        });
      });

      tableBody.querySelectorAll('.btn-note-row').forEach(btn => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const code = btn.dataset.code;
          const displayCode = formatDisplayCode(activeBrand, code);
          const nameIt = btn.dataset.name;
          const nameOrig = btn.dataset.orig;
          const hex = btn.dataset.hex;
          const text = [
            `Ditta: ${cfg.label}`,
            `Numero / Codice: ${displayCode}`,
            `Colore: ${nameIt}`,
            nameOrig && nameOrig !== nameIt ? `Catalogo originale: ${nameOrig}` : ''
          ].filter(Boolean).join('\n');
          if (window.NotesApp && window.NotesApp.sendSnippetToNotes) {
            window.NotesApp.sendSnippetToNotes(`${cfg.label} ${displayCode} — ${nameIt}`, text, hex);
          }
        });
      });

      // Clicking anywhere on a row also opens its conversion
      tableBody.querySelectorAll('tr[data-code]').forEach(tr => {
        tr.addEventListener('click', () => {
          const code = tr.dataset.code;
          if (window.ConverterApp && window.ConverterApp.openConversion) {
            window.ConverterApp.openConversion(activeBrand, code);
          }
        });
      });
    }

    function selectBrand(brandKey, resetFilter = false) {
      if (!CATALOG_ITEM_MAP[brandKey]) {
        brandKey = 'humbrol';
      }
      activeBrand = brandKey;
      if (resetFilter && filterInput) {
        filterInput.value = '';
        if (clearFilterBtn) clearFilterBtn.hidden = true;
      }
      if (pillsContainer) {
        pillsContainer.querySelectorAll('.brand-pill-btn').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.brand === activeBrand);
        });
      }
      renderBanner();
      renderTable();
    }

    function openBrandTable(brandKey) {
      const target = CATALOG_ITEM_MAP[brandKey] ? brandKey : 'humbrol';
      selectBrand(target, false);
      if (window.App && window.App.switchTab) {
        window.App.switchTab('brand-tables');
      }
      const panel = document.getElementById('tab-brand-tables');
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function init() {
      if (!pillsContainer) return;
      renderBrandSelector();
      renderBanner();
      renderTable();

      if (filterInput) {
        filterInput.addEventListener('input', () => {
          if (clearFilterBtn) clearFilterBtn.hidden = !filterInput.value.trim();
          renderTable();
        });
      }

      if (clearFilterBtn) {
        clearFilterBtn.addEventListener('click', () => {
          filterInput.value = '';
          clearFilterBtn.hidden = true;
          renderTable();
          filterInput.focus();
        });
      }

      if (sortCodeBtn) {
        sortCodeBtn.addEventListener('click', () => {
          sortBy = 'code';
          sortCodeBtn.classList.add('active');
          if (sortNameBtn) sortNameBtn.classList.remove('active');
          renderTable();
        });
      }

      if (sortNameBtn) {
        sortNameBtn.addEventListener('click', () => {
          sortBy = 'name';
          sortNameBtn.classList.add('active');
          if (sortCodeBtn) sortCodeBtn.classList.remove('active');
          renderTable();
        });
      }
    }

    return {
      init,
      openBrandTable,
      selectBrand,
      hasBrand: (k) => Boolean(CATALOG_ITEM_MAP[k]),
      getBrandLabel: (k) => (CATALOG_ITEM_MAP[k] ? CATALOG_ITEM_MAP[k].label : '')
    };
  })();
})();
