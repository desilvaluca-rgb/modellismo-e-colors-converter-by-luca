/**
 * ModelColor Pro — Dilution Calculator Module
 * Supports:
 * - Enamels -> White Spirit
 * - Non-water Acrylics -> Alcool Isopropilico (IPA)
 * - Water-based Acrylics -> Explicit warning: NO Alcool Isopropilico / NO White Spirit
 * - Pure paint volumes: 10 ml, 5 ml, 3 ml, 2,5 ml (+ custom)
 * - Dilutions: 10%, 20%, 30%, 40% (+ custom)
 * - Tools: Dropper (Contagocce), Insulin Syringe (1 ml / 100 UI), 2.5 ml Syringe
 */

window.DilutionApp = (function () {
  const paintTypeWrap = document.getElementById('dil-paint-type');
  const volPresets = document.getElementById('dil-volume-presets');
  const customVolInput = document.getElementById('dil-custom-vol');
  const pctPresets = document.getElementById('dil-percent-presets');
  const customPctInput = document.getElementById('dil-custom-pct');
  const toolSelector = document.getElementById('dil-tool-selector');
  const dropperCalibRow = document.getElementById('dropper-calibration');
  const dropsPerMlInput = document.getElementById('drops-per-ml');
  const resultCard = document.getElementById('dil-result-card');
  const summaryBody = document.getElementById('dil-summary-body');
  const btnSaveDilNote = document.getElementById('btn-save-dil-note');

  let state = {
    paintType: 'enamel', // 'enamel' | 'acrylic-alcohol' | 'acrylic-water'
    volumeMl: 10,
    percent: 20,
    tool: 'dropper', // 'dropper' | 'insulin' | 'syringe25'
    dropsPerMl: 20,
    contextColorName: ''
  };

  const PAINT_INFO = {
    'enamel': {
      label: 'Smalti (Enamels)',
      thinner: 'White Spirit',
      bannerClass: 'enamel',
      bannerIcon: '🧪',
      bannerText: '<strong>Diluente corretto: White Spirit</strong> (acquaragia inodore per modellismo). Ideale per Humbrol e Model Master Enamel.'
    },
    'acrylic-alcohol': {
      label: 'Acrilici non ad acqua',
      thinner: 'Alcool Isopropilico (IPA)',
      bannerClass: 'alcohol',
      bannerIcon: '⚗️',
      bannerText: '<strong>Diluente corretto: Alcool Isopropilico (IPA)</strong>. Ideale per Tamiya (X/XF), Mr. Hobby Aqueous e acrilici a base alcolica.'
    },
    'acrylic-water': {
      label: 'Acrilici ad acqua',
      thinner: 'NO Alcool Isopropilico / NO White Spirit',
      bannerClass: 'water',
      bannerIcon: '⚠️',
      bannerText: '<strong>ATTENZIONE — Acrilici ad acqua: NON usare Alcool Isopropilico né White Spirit!</strong> (L\'alcool fa raggrumare/coagulare i vinilici come Vallejo e Lifecolor). Usare solo acqua distillata o diluente acrilico specifico a base acqua.'
    }
  };

  function fmt(num, dec = 2) {
    return Number(num).toLocaleString('it-IT', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    });
  }

  function formatInsulin(ml) {
    const ui = Math.round(ml * 100);
    if (ml <= 1) {
      return `${fmt(ml, 2)} ml (${ui} UI)`;
    }
    const full = Math.floor(ml);
    const remMl = ml - full;
    const remUi = Math.round(remMl * 100);
    if (remUi === 0) {
      return `${full} siringh${full === 1 ? 'a' : 'e'} da 1 ml (${ui} UI)`;
    }
    return `${full} sir. + ${fmt(remMl, 2)} ml (${remUi} UI)`;
  }

  function formatSyringe25(ml) {
    if (ml <= 2.5) {
      return `${fmt(ml, 2)} ml`;
    }
    const full = Math.floor(ml / 2.5);
    const rem = ml - full * 2.5;
    if (rem < 0.01) {
      return `${full} siringh${full === 1 ? 'a' : 'e'} da 2,5 ml`;
    }
    return `${full} sir. (2,5 ml) + ${fmt(rem, 2)} ml`;
  }

  function init() {
    paintTypeWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.type-card');
      if (!btn) return;
      setPaintType(btn.dataset.type);
    });

    volPresets.addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      state.volumeMl = parseFloat(btn.dataset.vol);
      customVolInput.value = state.volumeMl;
      syncPresetButtons(volPresets, 'vol', state.volumeMl);
      render();
    });

    customVolInput.addEventListener('input', () => {
      const v = parseFloat(customVolInput.value);
      if (!isNaN(v) && v > 0) {
        state.volumeMl = v;
        syncPresetButtons(volPresets, 'vol', state.volumeMl);
        render();
      }
    });

    pctPresets.addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      state.percent = parseFloat(btn.dataset.pct);
      customPctInput.value = state.percent;
      syncPresetButtons(pctPresets, 'pct', state.percent);
      render();
    });

    customPctInput.addEventListener('input', () => {
      const p = parseFloat(customPctInput.value);
      if (!isNaN(p) && p > 0) {
        state.percent = p;
        syncPresetButtons(pctPresets, 'pct', state.percent);
        render();
      }
    });

    toolSelector.addEventListener('click', (e) => {
      const btn = e.target.closest('.tool-btn');
      if (!btn) return;
      state.tool = btn.dataset.tool;
      toolSelector.querySelectorAll('.tool-btn').forEach(b => b.classList.toggle('active', b === btn));
      dropperCalibRow.hidden = state.tool !== 'dropper';
      render();
    });

    dropsPerMlInput.addEventListener('input', () => {
      const d = parseInt(dropsPerMlInput.value, 10);
      if (!isNaN(d) && d >= 5 && d <= 60) {
        state.dropsPerMl = d;
        render();
      }
    });

    btnSaveDilNote.addEventListener('click', saveCurrentToNotes);

    render();
  }

  function syncPresetButtons(container, attr, val) {
    container.querySelectorAll('.preset-btn').forEach(b => {
      b.classList.toggle('active', Math.abs(parseFloat(b.dataset[attr]) - val) < 0.001);
    });
  }

  function setPaintType(type, colorName = '') {
    state.paintType = type;
    state.contextColorName = colorName;
    paintTypeWrap.querySelectorAll('.type-card').forEach(b => {
      b.classList.toggle('active', b.dataset.type === type);
    });
    render();
  }

  function render() {
    const info = PAINT_INFO[state.paintType];
    const paintMl = state.volumeMl;
    const thinnerMl = paintMl * (state.percent / 100);
    const totalMl = paintMl + thinnerMl;

    const paintDrops = Math.round(paintMl * state.dropsPerMl);
    const thinnerDrops = Math.round(thinnerMl * state.dropsPerMl);
    const totalDrops = paintDrops + thinnerDrops;

    let toolMainLabel = '';
    let toolMainVal = '';
    let toolSub = '';
    let visualBlock = '';

    if (state.tool === 'dropper') {
      toolMainLabel = `Gocce di ${state.paintType === 'acrylic-water' ? 'Acqua / Diluente' : info.thinner}`;
      toolMainVal = `${thinnerDrops} gocce`;
      toolSub = `su ${paintDrops} gocce di colore puro (${state.dropsPerMl} gtt/ml)`;
      visualBlock = `
        <div class="syringe-visual">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;">
            <span><strong>Dosaggio Contagocce (${state.percent}%)</strong></span>
            <span>Totale miscela: <strong>${totalDrops} gocce</strong> (${fmt(totalMl, 2)} ml)</span>
          </div>
          <div class="syringe-bar-track">
            <div class="syringe-bar-fill" style="width:${Math.min(100, (thinnerMl / totalMl) * 100).toFixed(1)}%;"></div>
          </div>
          <small class="muted">Colore puro: ${paintDrops} gocce (${fmt(paintMl, 2)} ml) + Diluente: ${thinnerDrops} gocce (${fmt(thinnerMl, 2)} ml)</small>
        </div>
      `;
    } else if (state.tool === 'insulin') {
      const ui = Math.round(thinnerMl * 100);
      const fillPct = Math.min(100, ((thinnerMl % 1 || (thinnerMl > 0 ? 1 : 0)) / 1) * 100);
      toolMainLabel = `Siringa Insulina (1 ml = 100 UI)`;
      toolMainVal = `${fmt(thinnerMl, 2)} ml`;
      toolSub = formatInsulin(thinnerMl);
      visualBlock = `
        <div class="syringe-visual">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;">
            <span><strong>Scala Siringa Insulina (0 – 100 UI)</strong></span>
            <span>Totale: <strong>${ui} UI</strong> (${fmt(thinnerMl, 2)} ml)</span>
          </div>
          <div class="syringe-bar-track">
            <div class="syringe-bar-fill" style="width:${fillPct.toFixed(1)}%;"></div>
          </div>
          <small class="muted">${thinnerMl > 1 ? `Aspira ${formatInsulin(thinnerMl)} di diluente.` : `Aspira fino alla tacca ${ui} UI (${fmt(thinnerMl, 2)} ml) sulla siringa da insulina.`}</small>
        </div>
      `;
    } else {
      const fillPct = Math.min(100, ((thinnerMl % 2.5 || (thinnerMl > 0 ? 2.5 : 0)) / 2.5) * 100);
      toolMainLabel = `Siringa da 2,5 ml`;
      toolMainVal = `${fmt(thinnerMl, 2)} ml`;
      toolSub = formatSyringe25(thinnerMl);
      visualBlock = `
        <div class="syringe-visual">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;">
            <span><strong>Scala Siringa da 2,5 ml</strong></span>
            <span>Diluente: <strong>${formatSyringe25(thinnerMl)}</strong></span>
          </div>
          <div class="syringe-bar-track">
            <div class="syringe-bar-fill" style="width:${fillPct.toFixed(1)}%;"></div>
          </div>
          <small class="muted">${thinnerMl > 2.5 ? `Riempi ${formatSyringe25(thinnerMl)} di diluente.` : `Aspira fino a ${fmt(thinnerMl, 2)} ml sulla siringa da 2,5 ml.`}</small>
        </div>
      `;
    }

    const contextHeader = state.contextColorName
      ? `<div class="muted" style="font-size:12px;margin-bottom:8px;">Colore selezionato dal convertitore: <strong>${state.contextColorName}</strong></div>`
      : '';

    resultCard.innerHTML = `
      ${contextHeader}
      <div class="dil-banner ${info.bannerClass}">
        <span style="font-size:22px;">${info.bannerIcon}</span>
        <div>${info.bannerText}</div>
      </div>

      <div class="dil-kpi-grid">
        <div class="dil-kpi">
          <span class="dil-kpi-label">Colore Puro</span>
          <span class="dil-kpi-val">${fmt(paintMl, 2)} ml</span>
          <span class="dil-kpi-sub">${paintDrops} gocce</span>
        </div>
        <div class="dil-kpi primary">
          <span class="dil-kpi-label">${toolMainLabel}</span>
          <span class="dil-kpi-val">${toolMainVal}</span>
          <span class="dil-kpi-sub">${toolSub}</span>
        </div>
        <div class="dil-kpi">
          <span class="dil-kpi-label">Volume Finale (${state.percent}%)</span>
          <span class="dil-kpi-val">${fmt(totalMl, 2)} ml</span>
          <span class="dil-kpi-sub">Rapporto 100 : ${state.percent}</span>
        </div>
      </div>

      ${visualBlock}
    `;

    // Render 10% / 20% / 30% / 40% comparison table
    const presets = [10, 20, 30, 40];
    summaryBody.innerHTML = presets.map(p => {
      const thMl = paintMl * (p / 100);
      const tot = paintMl + thMl;
      const gtt = Math.round(thMl * state.dropsPerMl);
      const isActive = Math.abs(state.percent - p) < 0.01;
      return `
        <tr class="${isActive ? 'active-row' : ''}">
          <td><strong>${p}%</strong></td>
          <td><code>${fmt(thMl, 2)} ml</code></td>
          <td>${gtt} gocce</td>
          <td>${formatInsulin(thMl)}</td>
          <td>${formatSyringe25(thMl)}</td>
          <td>${fmt(tot, 2)} ml</td>
        </tr>
      `;
    }).join('');
  }

  function saveCurrentToNotes() {
    const info = PAINT_INFO[state.paintType];
    const thMl = state.volumeMl * (state.percent / 100);
    const totMl = state.volumeMl + thMl;
    const thGtt = Math.round(thMl * state.dropsPerMl);
    const title = state.contextColorName
      ? `Diluizione ${state.contextColorName} (${state.percent}%)`
      : `Diluizione ${info.label} al ${state.percent}%`;

    const text = [
      `Tipo colore: ${info.label}`,
      `Diluente: ${info.thinner}`,
      `Colore puro: ${fmt(state.volumeMl, 2)} ml (${Math.round(state.volumeMl * state.dropsPerMl)} gocce)`,
      `Diluizione ${state.percent}% -> Diluente: ${fmt(thMl, 2)} ml`,
      `• Contagocce: ${thGtt} gocce (${state.dropsPerMl} gtt/ml)`,
      `• Siringa Insulina: ${formatInsulin(thMl)}`,
      `• Siringa 2,5 ml: ${formatSyringe25(thMl)}`,
      `Volume totale miscela: ${fmt(totMl, 2)} ml`
    ].join('\n');

    window.NotesApp.sendSnippetToNotes(title, text);
  }

  return { init, setPaintType };
})();
