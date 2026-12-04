/**
 * ModelColor Pro — Airbrush Dilution & Pressure Calibration Module
 * Calculates optimal thinner percentage and exact doses (ml, drops, insulin UI, 2.5 ml syringe)
 * based on:
 * - Paint type: Enamels (White Spirit), Acrylic IPA (Alcool Isopropilico), Water-based Acrylic (NO IPA / NO White Spirit)
 * - Nozzle size (dima): 0.2, 0.3, 0.4, 0.5 mm
 * - Air pressure: PSI (8–35 PSI) with live BAR conversion
 */

window.AirbrushApp = (function () {
  const paintTypeWrap = document.getElementById('ab-paint-type');
  const nozzleWrap = document.getElementById('ab-nozzle-presets');
  const psiSlider = document.getElementById('ab-psi-slider');
  const psiPresets = document.getElementById('ab-psi-presets');
  const psiReadout = document.getElementById('ab-psi-readout');
  const psiZone = document.getElementById('ab-psi-zone');
  const volPresets = document.getElementById('ab-vol-presets');
  const customVolInput = document.getElementById('ab-custom-vol');
  const resultCard = document.getElementById('ab-result-card');
  const summaryBody = document.getElementById('ab-summary-body');
  const btnSaveNote = document.getElementById('btn-save-ab-note');

  let state = {
    paintType: 'enamel',
    nozzle: 0.3,
    psi: 15,
    volumeMl: 2.5
  };

  const NOZZLE_CONFIG = {
    '0.2': {
      baseDil: 65,
      minPsi: 10,
      maxPsi: 18,
      idealPsi: '10–16 PSI (0,7–1,1 bar)',
      distance: '2–5 cm (dettagli, linee sottili, mottling)',
      use: 'Dettaglio fine / Mimetiche'
    },
    '0.3': {
      baseDil: 45,
      minPsi: 12,
      maxPsi: 22,
      idealPsi: '14–20 PSI (1,0–1,4 bar)',
      distance: '6–10 cm (uso generale modellismo)',
      use: 'Universale / Standard'
    },
    '0.4': {
      baseDil: 35,
      minPsi: 15,
      maxPsi: 26,
      idealPsi: '16–24 PSI (1,1–1,7 bar)',
      distance: '10–15 cm (campiture medie e trasparenti)',
      use: 'Campiture medie / Vernici'
    },
    '0.5': {
      baseDil: 25,
      minPsi: 18,
      maxPsi: 30,
      idealPsi: '18–28 PSI (1,2–1,9 bar)',
      distance: '12–18 cm (grandi superfici e primer)',
      use: 'Grandi superfici / Primer'
    }
  };

  const PAINT_CONFIG = {
    'enamel': {
      label: 'Smalti (Enamels)',
      thinner: 'White Spirit',
      offset: 5,
      bannerClass: 'enamel',
      bannerIcon: '🧪',
      bannerText: '<strong>Diluente Aerografo: White Spirit</strong> (acquaragia inodore). Mescolare bene lo smalto prima di diluire; ottima atomizzazione a pressioni moderate.',
      extraTip: 'Pulisci subito l\'aerografo con White Spirit o Nitro dopo l\'uso.'
    },
    'acrylic-alcohol': {
      label: 'Acrilico a Isopropilico',
      thinner: 'Alcool Isopropilico (IPA)',
      offset: 0,
      bannerClass: 'alcohol',
      bannerIcon: '⚗️',
      bannerText: '<strong>Diluente Aerografo: Alcool Isopropilico (IPA)</strong>. Ideale per Tamiya X/XF, Mr. Hobby Aqueous e AK Real Colors.',
      extraTip: 'Aggiungi 1–2 gocce di retarder acrilico se lavori a lungo con ugello 0,2 mm.'
    },
    'acrylic-water': {
      label: 'Acrilico ad Acqua',
      thinner: 'Diluente Acrilico Base Acqua / Acqua Distillata',
      offset: -5,
      bannerClass: 'water',
      bannerIcon: '⚠️',
      bannerText: '<strong>ATTENZIONE — Acrilico ad Acqua: NON usare Alcool Isopropilico né White Spirit!</strong> (Coagula e intasa subito la duse). Usa diluente acrilico specifico ad acqua o acqua distillata + 10% Flow Improver.',
      extraTip: 'Per evitare il "tip dry" (vernice secca in punta) aggiungi 1–2 gocce di Flow Improver.'
    }
  };

  function fmt(num, dec = 2) {
    return Number(num).toLocaleString('it-IT', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    });
  }

  function calcDilutionPct(nozzle, psi, paintType) {
    const nCfg = NOZZLE_CONFIG[String(nozzle)];
    const pCfg = PAINT_CONFIG[paintType];
    // Relative to 18 PSI reference: lower PSI requires higher dilution, higher PSI allows slightly thicker paint
    const psiDelta = 18 - psi;
    const psiAdj = psiDelta >= 0 ? psiDelta * 2.2 : psiDelta * 1.4;
    const raw = nCfg.baseDil + pCfg.offset + psiAdj;
    // Round to nearest 5% and clamp between 15% and 100%
    const rounded = Math.round(raw / 5) * 5;
    return Math.max(15, Math.min(100, rounded));
  }

  function formatInsulin(ml) {
    const ui = Math.round(ml * 100);
    if (ml <= 1) return `${ui} UI (${fmt(ml, 2)} ml)`;
    const full = Math.floor(ml);
    const remUi = Math.round((ml - full) * 100);
    return remUi === 0 ? `${full} sir. da 1 ml (${ui} UI)` : `${full} sir. + ${remUi} UI`;
  }

  function formatSyringe25(ml) {
    if (ml <= 2.5) return `${fmt(ml, 2)} ml`;
    const full = Math.floor(ml / 2.5);
    const rem = ml - full * 2.5;
    return rem < 0.01 ? `${full} sir. da 2,5 ml` : `${full} sir. + ${fmt(rem, 2)} ml`;
  }

  function getConsistencyLabel(pct) {
    if (pct >= 70) return 'Molto fluido (tipo velo / pre-shading)';
    if (pct >= 45) return 'Latte scremato (ideale per dettagli)';
    if (pct >= 30) return 'Latte intero (copertura fluida uniforme)';
    return 'Semi-denso (fondi / primer / grandi aree)';
  }

  function getPsiZoneLabel(psi) {
    if (psi <= 12) return 'Bassa pressione — dettagli finissimi e mottling';
    if (psi <= 18) return 'Pressione media-bassa — ideale per mimetiche e controllo';
    if (psi <= 24) return 'Pressione media — campiture uniformi e trasparenti';
    return 'Alta pressione — grandi superfici, primer e fondi';
  }

  function init() {
    paintTypeWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.type-card');
      if (!btn) return;
      state.paintType = btn.dataset.type;
      paintTypeWrap.querySelectorAll('.type-card').forEach(b => b.classList.toggle('active', b === btn));
      render();
    });

    nozzleWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      state.nozzle = parseFloat(btn.dataset.nozzle);
      nozzleWrap.querySelectorAll('.preset-btn').forEach(b => b.classList.toggle('active', b === btn));
      render();
    });

    psiSlider.addEventListener('input', () => {
      state.psi = parseInt(psiSlider.value, 10);
      syncPsiButtons();
      render();
    });

    psiPresets.addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      state.psi = parseInt(btn.dataset.psi, 10);
      psiSlider.value = state.psi;
      syncPsiButtons();
      render();
    });

    volPresets.addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      state.volumeMl = parseFloat(btn.dataset.vol);
      customVolInput.value = state.volumeMl;
      syncVolButtons();
      render();
    });

    customVolInput.addEventListener('input', () => {
      const v = parseFloat(customVolInput.value);
      if (!isNaN(v) && v > 0) {
        state.volumeMl = v;
        syncVolButtons();
        render();
      }
    });

    btnSaveNote.addEventListener('click', saveSetupToNotes);

    render();
  }

  function syncPsiButtons() {
    psiPresets.querySelectorAll('.preset-btn').forEach(b => {
      b.classList.toggle('active', parseInt(b.dataset.psi, 10) === state.psi);
    });
  }

  function syncVolButtons() {
    volPresets.querySelectorAll('.preset-btn').forEach(b => {
      b.classList.toggle('active', Math.abs(parseFloat(b.dataset.vol) - state.volumeMl) < 0.001);
    });
  }

  function render() {
    const bar = state.psi * 0.06895;
    psiReadout.innerHTML = `${state.psi} PSI <small>(${fmt(bar, 2)} bar)</small>`;
    psiZone.textContent = getPsiZoneLabel(state.psi);

    const nCfg = NOZZLE_CONFIG[String(state.nozzle)];
    const pCfg = PAINT_CONFIG[state.paintType];
    const dilPct = calcDilutionPct(state.nozzle, state.psi, state.paintType);

    const paintMl = state.volumeMl;
    const thinnerMl = paintMl * (dilPct / 100);
    const totalMl = paintMl + thinnerMl;
    const paintDrops = Math.round(paintMl * 20);
    const thinnerDrops = Math.round(thinnerMl * 20);

    // Evaluate pressure vs nozzle match
    let statusClass = 'ok';
    let statusMsg = `✅ <strong>Combinazione ottimale</strong>: ${state.psi} PSI (${fmt(bar, 2)} bar) è perfetto per ugello <strong>${String(state.nozzle).replace('.', ',')} mm</strong> (fascia ideale ${nCfg.idealPsi}).`;
    if (state.psi > nCfg.maxPsi) {
      statusClass = 'warn';
      statusMsg = `⚠️ <strong>Pressione alta per ugello ${String(state.nozzle).replace('.', ',')} mm</strong>: rischio overspray, ragnatele (spidering) e colore secco in punta. Fascia consigliata: <strong>${nCfg.idealPsi}</strong>.`;
    } else if (state.psi < nCfg.minPsi) {
      statusClass = 'warn';
      statusMsg = `⚠️ <strong>Pressione bassa per ugello ${String(state.nozzle).replace('.', ',')} mm</strong>: rischio goccioline/buccia d'arancia se non diluisci molto bene. Fascia consigliata: <strong>${nCfg.idealPsi}</strong>.`;
    }

    resultCard.innerHTML = `
      <div class="dil-banner ${pCfg.bannerClass}">
        <span style="font-size:22px;">${pCfg.bannerIcon}</span>
        <div>${pCfg.bannerText}</div>
      </div>

      <div class="ab-status-pill ${statusClass}">${statusMsg}</div>

      <div class="dil-kpi-grid">
        <div class="dil-kpi primary">
          <span class="dil-kpi-label">Diluizione Consigliata</span>
          <span class="dil-kpi-val">${dilPct}%</span>
          <span class="dil-kpi-sub">Rapporto 100 : ${dilPct}</span>
        </div>
        <div class="dil-kpi">
          <span class="dil-kpi-label">Diluente da aggiungere</span>
          <span class="dil-kpi-val">${fmt(thinnerMl, 2)} ml</span>
          <span class="dil-kpi-sub">${thinnerDrops} gocce (su ${paintDrops} gtt colore)</span>
        </div>
        <div class="dil-kpi">
          <span class="dil-kpi-label">Volume Totale Coppetta</span>
          <span class="dil-kpi-val">${fmt(totalMl, 2)} ml</span>
          <span class="dil-kpi-sub">Insulina: ${formatInsulin(thinnerMl)}</span>
        </div>
      </div>

      <div class="ab-tips-grid">
        <div class="ab-tip-box">
          <strong>Consistenza Target</strong>
          ${getConsistencyLabel(dilPct)}
        </div>
        <div class="ab-tip-box">
          <strong>Distanza dal Modello</strong>
          ${nCfg.distance}
        </div>
        <div class="ab-tip-box">
          <strong>Dosaggio Siringhe (Diluente)</strong>
          Insulina: <code>${formatInsulin(thinnerMl)}</code><br/>
          Siringa 2,5 ml: <code>${formatSyringe25(thinnerMl)}</code>
        </div>
        <div class="ab-tip-box">
          <strong>Consiglio Pratico</strong>
          ${pCfg.extraTip}
        </div>
      </div>
    `;

    // Render nozzle comparison table (0.2 / 0.3 / 0.4 / 0.5 mm) at current PSI & volume
    const nozzles = [0.2, 0.3, 0.4, 0.5];
    summaryBody.innerHTML = nozzles.map(nz => {
      const pct = calcDilutionPct(nz, state.psi, state.paintType);
      const thMl = paintMl * (pct / 100);
      const gtt = Math.round(thMl * 20);
      const active = Math.abs(nz - state.nozzle) < 0.01;
      return `
        <tr class="${active ? 'active-row' : ''}">
          <td><strong>${String(nz).replace('.', ',')} mm</strong></td>
          <td><strong>${pct}%</strong></td>
          <td><code>${fmt(thMl, 2)} ml</code></td>
          <td>${gtt} gocce</td>
          <td>${formatInsulin(thMl)}</td>
          <td>${formatSyringe25(thMl)}</td>
        </tr>
      `;
    }).join('');
  }

  function saveSetupToNotes() {
    const pCfg = PAINT_CONFIG[state.paintType];
    const nCfg = NOZZLE_CONFIG[String(state.nozzle)];
    const dilPct = calcDilutionPct(state.nozzle, state.psi, state.paintType);
    const bar = state.psi * 0.06895;
    const thMl = state.volumeMl * (dilPct / 100);
    const gtt = Math.round(thMl * 20);

    const title = `Setup Airbrush ${String(state.nozzle).replace('.', ',')} mm @ ${state.psi} PSI (${pCfg.label})`;
    const text = [
      `Tipo colore: ${pCfg.label}`,
      `Diluente: ${pCfg.thinner}`,
      `Ugello (dima): ${String(state.nozzle).replace('.', ',')} mm (${nCfg.use})`,
      `Pressione: ${state.psi} PSI (${fmt(bar, 2)} bar)`,
      `Diluizione consigliata: ${dilPct}% (rapporto 100 : ${dilPct})`,
      `Colore puro: ${fmt(state.volumeMl, 2)} ml (${Math.round(state.volumeMl * 20)} gocce)`,
      `Diluente da aggiungere: ${fmt(thMl, 2)} ml | ${gtt} gocce | Insulina: ${formatInsulin(thMl)} | Siringa 2,5 ml: ${formatSyringe25(thMl)}`,
      `Distanza consigliata: ${nCfg.distance}`
    ].join('\n');

    window.NotesApp.sendSnippetToNotes(title, text);
  }

  return { init };
})();
