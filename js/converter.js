/**
 * ModelColor Pro — Color Converter Module
 * Supports searching by brand/code, splitting results into Acrylics & Enamels,
 * filtering by paint category, and jumping to Dilution Calculator or Notes.
 */

window.ConverterApp = (function () {
  const brandSelect = document.getElementById('brand-select');
  const codeInput = document.getElementById('code-input');
  const datalist = document.getElementById('brand-codes-list');
  const brandHint = document.getElementById('brand-hint');
  const btnClear = document.getElementById('btn-clear-search');
  const btnSearch = document.getElementById('btn-search-color');
  const btnOpenBrandTable = document.getElementById('btn-open-brand-table');
  const btnBrowse = document.getElementById('btn-browse-all');
  const btnCloseTable = document.getElementById('btn-close-table');
  const tableFilterInput = document.getElementById('table-filter-input');
  const fullTableCard = document.getElementById('full-table-card');
  const fullTableBody = document.getElementById('full-table-body');
  const resultsContainer = document.getElementById('converter-results');
  const quickCodesList = document.getElementById('quick-codes-list');
  const quickCodesBar = document.getElementById('quick-codes-bar');
  const categoryFilter = document.getElementById('category-filter');
  const dbStats = document.getElementById('db-stats');

  let activeCatFilter = 'all';

  const ACRYLIC_BRANDS = ['ak', 'mrPaint', 'tamiya', 'mrHobby', 'vallejo', 'lifecolor', 'hataka', 'modelMasterAcryl'];
  const ENAMEL_BRANDS = ['humbrol', 'revell', 'modelMasterEnamel'];

  function norm(str) {
    return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function tokenizeCode(val) {
    return String(val || '')
      .split('/')
      .map(s => norm(s))
      .filter(Boolean);
  }

  function init() {
    renderStats();
    updateBrandHelpers();
    renderFullTable('');

    brandSelect.addEventListener('change', () => {
      updateBrandHelpers();
      if (codeInput.value.trim()) {
        runSearch();
      } else {
        renderWelcomeOrSample();
      }
    });

    codeInput.addEventListener('input', () => {
      btnClear.hidden = !codeInput.value.trim();
      runSearch();
    });

    codeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runSearch();
      }
    });

    btnClear.addEventListener('click', () => {
      codeInput.value = '';
      btnClear.hidden = true;
      renderWelcomeOrSample();
      codeInput.focus();
    });

    btnSearch.addEventListener('click', runSearch);

    if (btnOpenBrandTable) {
      btnOpenBrandTable.addEventListener('click', () => {
        if (window.BrandTablesApp && window.BrandTablesApp.openBrandTable) {
          window.BrandTablesApp.openBrandTable(brandSelect.value);
        }
      });
    }

    btnBrowse.addEventListener('click', () => {
      fullTableCard.hidden = !fullTableCard.hidden;
      if (!fullTableCard.hidden) {
        fullTableCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    btnCloseTable.addEventListener('click', () => {
      fullTableCard.hidden = true;
    });

    tableFilterInput.addEventListener('input', () => {
      renderFullTable(tableFilterInput.value);
    });

    categoryFilter.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      categoryFilter.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeCatFilter = chip.dataset.cat;
      runSearch();
    });

    renderWelcomeOrSample();
  }

  function renderStats() {
    const db = window.COLOR_DB || [];
    const humbrolCount = db.filter(c => c.humbrol).length;
    const revellCount = db.filter(c => c.revell).length;
    const mrpCount = db.filter(c => c.mrPaint).length;
    const tamiyaCount = db.filter(c => c.tamiya).length;
    const vallejoCount = db.filter(c => c.vallejo).length;
    dbStats.innerHTML = `
      <span class="stat-pill"><strong>${db.length}</strong> Colori totali</span>
      <span class="stat-pill"><strong>${mrpCount}</strong> Mr. Paint</span>
      <span class="stat-pill"><strong>${revellCount}</strong> Revell Enamel</span>
      <span class="stat-pill"><strong>${humbrolCount}</strong> Humbrol</span>
      <span class="stat-pill"><strong>${tamiyaCount}</strong> Tamiya</span>
      <span class="stat-pill"><strong>${vallejoCount}</strong> Vallejo</span>
    `;
  }

  function getUniqueCodesForBrand(brand) {
    const set = new Set();
    for (const row of window.COLOR_DB) {
      const val = row[brand];
      if (!val) continue;
      if (brand === 'standard' || brand === 'name') {
        set.add(val);
      } else {
        val.split('/').map(s => s.trim()).filter(Boolean).forEach(code => set.add(code));
      }
    }
    return Array.from(set);
  }

  function getUniqueCodesWithLabelsForBrand(brand) {
    const map = new Map();
    for (const row of window.COLOR_DB) {
      const val = row[brand];
      if (!val) continue;
      const itName = window.translateColorNameIt ? window.translateColorNameIt(row.name) : row.name;
      if (brand === 'standard' || brand === 'name') {
        if (!map.has(val)) map.set(val, itName);
      } else {
        val.split('/').map(s => s.trim()).filter(Boolean).forEach(code => {
          if (!map.has(code)) map.set(code, itName);
        });
      }
    }
    return map;
  }

  function updateBrandHelpers() {
    const brand = brandSelect.value;
    const meta = window.BRAND_META[brand];

    if (btnOpenBrandTable) {
      if (window.BrandTablesApp && window.BrandTablesApp.hasBrand(brand)) {
        btnOpenBrandTable.textContent = `🎨 Tabella ${window.BrandTablesApp.getBrandLabel(brand)}`;
      } else {
        btnOpenBrandTable.textContent = '🎨 Tabelle Ditte';
      }
    }

    if (meta) {
      brandHint.textContent = `${meta.categoryLabel} — ${meta.hint}`;
    } else if (brand === 'fs') {
      brandHint.textContent = 'Federal Standard 595 — Es. FS 34087, 36270, 35164, 34151 (puoi scrivere anche solo le 5 cifre)';
    } else if (brand === 'ral') {
      brandHint.textContent = 'Standard RAL — Es. RAL 7028, 7021, 6003, 8017, 9005 (puoi scrivere anche solo le 4 cifre)';
    } else if (brand === 'rlm') {
      brandHint.textContent = 'Standard RLM / RML Luftwaffe — Es. RLM 02, 04, 65, 66, 70, 71, 74, 75, 76, 79, 81, 82 (anche solo le 2 cifre)';
    } else if (brand === 'standard') {
      brandHint.textContent = 'Es. RAL 7028, FS 34087, RLM 02, BS381C/241';
    } else if (brand === 'name') {
      brandHint.textContent = 'Es. Bianco, Nero, Olive Drab, RLM 02, Dunkelgelb, RAF Dark Green';
    } else {
      brandHint.textContent = 'Cerca per qualsiasi codice, standard (FS/RAL/RLM) o nome (anche in italiano) in tutte le marche.';
    }

    datalist.innerHTML = '';
    quickCodesList.innerHTML = '';

    if (brand === 'all' || brand === 'name') {
      quickCodesBar.hidden = true;
      return;
    }

    const codeLabelMap = getUniqueCodesWithLabelsForBrand(brand);
    const codes = Array.from(codeLabelMap.keys());
    // Sort numerically when numeric
    codes.sort((a, b) => {
      const na = parseFloat(a.replace(/[^0-9.]/g, ''));
      const nb = parseFloat(b.replace(/[^0-9.]/g, ''));
      if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
      return a.localeCompare(b);
    });

    codes.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      const lbl = codeLabelMap.get(c);
      if (lbl) opt.label = lbl;
      datalist.appendChild(opt);
    });

    quickCodesBar.hidden = false;
    const sample = codes.slice(0, 14);
    sample.forEach(c => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-code-btn';
      btn.textContent = c;
      const lbl = codeLabelMap.get(c);
      if (lbl) btn.title = `${c} — ${lbl}`;
      btn.addEventListener('click', () => {
        codeInput.value = c;
        btnClear.hidden = false;
        runSearch();
      });
      quickCodesList.appendChild(btn);
    });
  }

  function matchRow(row, brand, query) {
    const q = norm(query);
    if (!q) return 0;

    if (brand === 'all') {
      const qNorm = q.replace(/\brml\b/g, 'rlm');
      const fields = ['ak', 'name', 'standard', 'fs', 'ral', 'rlm', 'mrHobby', 'mrPaint', 'tamiya', 'vallejo', 'hataka', 'humbrol', 'revell', 'modelMaster', 'lifecolor'];
      for (const f of fields) {
        const tokens = tokenizeCode(row[f]);
        if (tokens.includes(qNorm)) return 3;
      }
      for (const f of fields) {
        if (norm(row[f]).includes(qNorm)) return 1;
      }
      if (window.translateColorNameIt && norm(window.translateColorNameIt(row.name)).includes(qNorm)) {
        return 1;
      }
      return 0;
    }

    if (brand === 'fs' || brand === 'ral' || brand === 'rlm') {
      const val = norm(row[brand]);
      if (!val) return 0;
      const qNorm = q.replace(/^rml\s*/i, 'rlm ').replace(/\s+/g, ' ').trim();
      const qDigits = qNorm.replace(/^(fs|ral|rlm)\s*/i, '').trim();
      const valDigits = val.replace(/^(fs|ral|rlm)\s*/i, '').trim();
      if (val === qNorm || (qDigits && valDigits === qDigits)) return 3;
      if (val.includes(qNorm) || (qDigits && valDigits.includes(qDigits))) return 2;
      return 0;
    }

    if (brand === 'name' || brand === 'standard') {
      const qNorm = q.replace(/\brml\b/g, 'rlm');
      const v = norm(row[brand]);
      if (v === qNorm) return 3;
      if (v.includes(qNorm)) return 2;
      if (brand === 'name' && window.translateColorNameIt) {
        const vIt = norm(window.translateColorNameIt(row.name));
        if (vIt === qNorm) return 3;
        if (vIt.includes(qNorm)) return 2;
      }
      return 0;
    }

    const val = row[brand];
    if (!val) return 0;
    const tokens = tokenizeCode(val);
    // Exact token match (e.g. Humbrol "33" or Revell "08")
    if (tokens.includes(q)) return 3;
    // Leading-zero numeric equivalence (e.g. searching "8" matches Revell "08")
    if (/^\d+$/.test(q)) {
      const qNum = String(parseInt(q, 10));
      if (tokens.some(t => /^\d+$/.test(t) && String(parseInt(t, 10)) === qNum)) return 3;
    }
    // Strip prefixes like XF-, HTK-_, MRP-, RC, C, H for forgiving lookup (and leading zeros)
    const strippedTokens = tokens.map(t => t.replace(/^(xf-|x-|htk-_|htk-|mrp-|mrp|rc|ua|lc|c|h)/, '').replace(/^0+(\d)/, '$1'));
    const strippedQ = q.replace(/^(xf-|x-|htk-_|htk-|mrp-|mrp|rc|ua|lc|c|h)/, '').replace(/^0+(\d)/, '$1');
    if (strippedQ && strippedTokens.includes(strippedQ)) return 2;
    if (norm(val).includes(q)) return 1;
    return 0;
  }

  function runSearch() {
    const brand = brandSelect.value;
    const query = codeInput.value.trim();

    if (!query) {
      renderWelcomeOrSample();
      return;
    }

    const scored = [];
    for (const row of window.COLOR_DB) {
      const score = matchRow(row, brand, query);
      if (score > 0) scored.push({ row, score });
    }

    // If we have exact matches (score === 3), prioritize them; still show partial if none exact
    const exact = scored.filter(s => s.score === 3);
    const matches = (exact.length > 0 ? exact : scored.sort((a, b) => b.score - a.score)).map(s => s.row);

    renderResults(matches, brand, query);
  }

  function renderWelcomeOrSample() {
    const brand = brandSelect.value;
    // Show first 3 representative colors that have codes for the selected brand
    const sample = window.COLOR_DB.filter(r => brand === 'all' || brand === 'name' || r[brand]).slice(0, 3);
    resultsContainer.innerHTML = `
      <div class="muted" style="margin-bottom:4px;font-size:12.5px;">
        Suggerimento: digita un codice colore sopra oppure clicca uno dei codici rapidi. Ecco alcuni esempi dalla tabella:
      </div>
    `;
    sample.forEach(row => {
      resultsContainer.appendChild(buildResultCard(row, brand));
    });
  }

  function renderResults(matches, brand, query) {
    resultsContainer.innerHTML = '';

    if (matches.length === 0) {
      const brandLabel = window.BRAND_META[brand]?.label || brand;
      const availableCount = brand !== 'all' && brand !== 'name'
        ? getUniqueCodesForBrand(brand).length
        : window.COLOR_DB.length;

      resultsContainer.innerHTML = `
        <div class="empty-state">
          <h3>Nessuna corrispondenza trovata per "${escapeHtml(query)}"</h3>
          <p class="muted">
            Il codice <strong>${escapeHtml(query)}</strong> non è presente nello schema <em>tabella di conversione.pdf</em> (AK Real Colors) per <strong>${escapeHtml(brandLabel)}</strong>.
            ${brand !== 'all' ? `<br/>Nella tabella sono presenti <strong>${availableCount}</strong> codici per ${escapeHtml(brandLabel)}: usa i codici rapidi sopra oppure clicca "Mostra Tabella" per consultare tutto l'elenco.` : ''}
          </p>
        </div>
      `;
      return;
    }

    const countInfo = document.createElement('div');
    countInfo.className = 'muted';
    countInfo.style.fontSize = '12.5px';
    countInfo.innerHTML = `Trovate <strong>${matches.length}</strong> corrispondenze nella tabella di conversione:`;
    resultsContainer.appendChild(countInfo);

    matches.slice(0, 30).forEach(row => {
      resultsContainer.appendChild(buildResultCard(row, brand));
    });
  }

  function buildMatchRow(brandKey, codeVal, searchedBrand) {
    const meta = window.BRAND_META[brandKey];
    const isHighlighted = searchedBrand === brandKey;
    const rowEl = document.createElement('div');
    rowEl.className = `match-row${isHighlighted ? ' highlighted' : ''}`;

    const catTagClass = meta.category === 'enamel' ? 'enamel'
      : meta.category === 'acrylic-alcohol' ? 'alcohol' : 'water';

    rowEl.innerHTML = `
      <div class="match-brand">
        <strong>${meta.label}</strong>
        <small>${meta.categoryLabel}</small>
      </div>
      <div class="match-code-wrap">
        <span class="cat-tag ${catTagClass}">${meta.category === 'enamel' ? 'Smalto' : meta.category === 'acrylic-alcohol' ? 'Acr. Alcol' : 'Acr. Acqua'}</span>
        <span class="match-code">${escapeHtml(codeVal)}</span>
        <button type="button" class="mini-dil-btn" title="Calcola diluizione per ${meta.label}">💧</button>
      </div>
    `;

    rowEl.querySelector('.mini-dil-btn').addEventListener('click', () => {
      window.App.openDilutionFor(meta.dilType, `${meta.label} ${codeVal}`);
    });

    return rowEl;
  }

  function buildResultCard(row, searchedBrand) {
    const card = document.createElement('article');
    card.className = 'result-card';

    // Determine visible brands based on active category filter
    const acrylicMatches = ACRYLIC_BRANDS
      .filter(k => row[k])
      .filter(k => {
        if (activeCatFilter === 'all' || activeCatFilter === 'acrylic') return true;
        return window.BRAND_META[k].category === activeCatFilter;
      });

    const enamelMatches = ENAMEL_BRANDS
      .filter(k => row[k])
      .filter(() => activeCatFilter === 'all' || activeCatFilter === 'enamel');

    card.innerHTML = `
      <div class="result-header">
        <div class="result-title-wrap">
          <div class="color-swatch-lg" style="background:${row.hex};" title="${row.hex}"></div>
          <div>
            <h3>${escapeHtml(row.name)}</h3>
            <div class="result-meta">
              ${row.ak ? `<span>AK Ref: <code>${escapeHtml(row.ak)}</code></span>` : ''}
              ${!row.ak && row.revell ? `<span>Revell Enamel: <code>${escapeHtml(row.revell)}</code></span>` : ''}
              <span class="std-badges">
                ${row.fs ? `<span class="std-pill fs">${escapeHtml(row.fs)}</span>` : ''}
                ${row.ral ? `<span class="std-pill ral">${escapeHtml(row.ral)}</span>` : ''}
                ${row.rlm ? `<span class="std-pill rlm">${escapeHtml(row.rlm)}</span>` : ''}
                ${(!row.fs && !row.ral && !row.rlm && row.standard) ? `<span class="std-pill">${escapeHtml(row.standard)}</span>` : ''}
              </span>
            </div>
          </div>
        </div>
        <div class="result-actions">
          <button type="button" class="btn btn-secondary btn-sm btn-save-to-notes">📝 Salva negli Appunti</button>
        </div>
      </div>
      <div class="result-body">
        <div class="category-column" data-col="acrylic">
          <h4>Acrilici <span class="cat-tag alcohol">${acrylicMatches.length} marche</span></h4>
          <div class="match-list"></div>
        </div>
        <div class="category-column" data-col="enamel">
          <h4>Smalti (Enamels) <span class="cat-tag enamel">${enamelMatches.length} marche</span></h4>
          <div class="match-list"></div>
        </div>
      </div>
      ${row.mixes && row.mixes.length > 0 ? `
        <div class="mix-box">
          <div class="mix-box-header">
            <strong>🧪 Miscele consigliate per simulare questo colore</strong>
            <button type="button" class="btn btn-secondary btn-sm btn-copy-mix-notes">📝 Invia Miscela ad Appunti</button>
          </div>
          <ul class="mix-list">
            ${row.mixes.map(m => `<li>${escapeHtml(m)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
    `;

    const acrList = card.querySelector('[data-col="acrylic"] .match-list');
    const enmList = card.querySelector('[data-col="enamel"] .match-list');

    if (acrylicMatches.length === 0) {
      acrList.innerHTML = `<p class="empty-msg">Nessuna corrispondenza acrilica per questo filtro.</p>`;
    } else {
      acrylicMatches.forEach(k => acrList.appendChild(buildMatchRow(k, row[k], searchedBrand)));
    }

    if (enamelMatches.length === 0) {
      enmList.innerHTML = `<p class="empty-msg">Nessuna corrispondenza smalto (enamel) nello schema per questo colore.</p>`;
    } else {
      enamelMatches.forEach(k => enmList.appendChild(buildMatchRow(k, row[k], searchedBrand)));
    }

    const mixBtn = card.querySelector('.btn-copy-mix-notes');
    if (mixBtn) {
      mixBtn.addEventListener('click', () => {
        const stdTag = [row.fs, row.ral, row.rlm].filter(Boolean).join(' / ');
        const mixText = [
          `Colore: ${row.name}${stdTag ? ` (${stdTag})` : ''}`,
          '--- MISCELE CONSIGLIATE ---',
          ...row.mixes.map(m => `• ${m}`)
        ].join('\n');
        window.NotesApp.sendSnippetToNotes(`Miscela ${row.name}`, mixText, row.hex);
      });
    }

    card.querySelector('.btn-save-to-notes').addEventListener('click', () => {
      const lines = [
        `Colore: ${row.name}${row.ak ? ` (${row.ak})` : ''}`,
        row.fs ? `Federal Standard: ${row.fs}` : '',
        row.ral ? `RAL: ${row.ral}` : '',
        row.rlm ? `RLM: ${row.rlm}` : '',
        '--- ACRILICI ---',
        row.ak ? `AK Real Colors: ${row.ak}` : '',
        row.mrPaint ? `Mr. Paint (MRP): ${row.mrPaint}` : '',
        row.tamiya ? `Tamiya: ${row.tamiya}` : '',
        row.mrHobby ? `Mr. Hobby (GSI): ${row.mrHobby}` : '',
        row.vallejo ? `Vallejo: ${row.vallejo}` : '',
        row.hataka ? `Hataka: ${row.hataka}` : '',
        row.lifecolor ? `Lifecolor: ${row.lifecolor}` : '',
        row.modelMasterAcryl ? `Model Master Acryl: ${row.modelMasterAcryl}` : '',
        '--- SMALTI (ENAMELS) ---',
        row.humbrol ? `Humbrol: ${row.humbrol}` : '',
        row.revell ? `Revell Enamel: ${row.revell}` : '',
        row.modelMasterEnamel ? `Model Master Enamel: ${row.modelMasterEnamel}` : '',
        ...(row.mixes && row.mixes.length ? ['--- MISCELE CONSIGLIATE ---', ...row.mixes.map(m => `• ${m}`)] : [])
      ].filter(Boolean).join('\n');

      window.NotesApp.sendSnippetToNotes(row.name, lines, row.hex);
    });

    return card;
  }

  function renderFullTable(filterText) {
    const q = norm(filterText);
    const rows = window.COLOR_DB.filter(r => {
      if (!q) return true;
      return Object.values(r).some(v => norm(v).includes(q));
    });

    fullTableBody.innerHTML = rows.map(r => `
      <tr data-ak="${escapeHtml(r.ak)}" data-revell="${escapeHtml(r.revell)}">
        <td><span class="swatch-dot" style="background:${r.hex};"></span></td>
        <td><code>${escapeHtml(r.ak || '—')}</code></td>
        <td><strong>${escapeHtml(r.name)}</strong></td>
        <td>${escapeHtml(r.standard || '—')}</td>
        <td>${escapeHtml(r.mrHobby || '—')}</td>
        <td><code>${escapeHtml(r.mrPaint || '—')}</code></td>
        <td>${escapeHtml(r.tamiya || '—')}</td>
        <td>${escapeHtml(r.vallejo || '—')}</td>
        <td>${escapeHtml(r.hataka || '—')}</td>
        <td>${escapeHtml(r.lifecolor || '—')}</td>
        <td><strong>${escapeHtml(r.humbrol || '—')}</strong></td>
        <td><strong>${escapeHtml(r.revell || '—')}</strong></td>
        <td>${escapeHtml(r.modelMaster || '—')}</td>
      </tr>
    `).join('');

    fullTableBody.querySelectorAll('tr').forEach(tr => {
      tr.addEventListener('click', () => {
        const akCode = tr.dataset.ak;
        const revCode = tr.dataset.revell;
        if (akCode) {
          brandSelect.value = 'ak';
          updateBrandHelpers();
          codeInput.value = akCode;
        } else if (revCode) {
          brandSelect.value = 'revell';
          updateBrandHelpers();
          codeInput.value = revCode;
        }
        btnClear.hidden = false;
        runSearch();
        fullTableCard.hidden = true;
        resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function openConversion(brand, code) {
    if (brandSelect && brand) {
      brandSelect.value = brand;
      updateBrandHelpers();
    }
    if (codeInput) {
      codeInput.value = code || '';
      btnClear.hidden = !codeInput.value.trim();
    }
    if (window.App && window.App.switchTab) {
      window.App.switchTab('converter');
    }
    runSearch();
    if (resultsContainer) {
      resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return { init, openConversion };
})();
