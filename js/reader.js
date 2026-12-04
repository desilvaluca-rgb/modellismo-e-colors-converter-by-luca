/**
 * ModelColor Pro — Document, PDF & Google Drive Consultation Reader
 * Allows loading:
 * - Any local PDF or text document (.pdf, .txt, .md, .csv, .json, .html, .log, .xml)
 * - Any Google Drive PDF/text file or Google Doc via link or File ID (persisted in localStorage)
 * Supports selecting/copying text and sending it directly to Notes.
 */

window.ReaderApp = (function () {
  const GDRIVE_STORAGE_KEY = 'modelcolor_gdrive_docs_v1';

  const dropzone = document.getElementById('doc-dropzone');
  const fileInput = document.getElementById('doc-file-input');
  const docListEl = document.getElementById('doc-list');
  const activeTitleEl = document.getElementById('doc-active-title');
  const readerStage = document.getElementById('reader-stage');
  const pdfControls = document.getElementById('pdf-controls');
  const pdfPrev = document.getElementById('pdf-prev');
  const pdfNext = document.getElementById('pdf-next');
  const pdfPageInfo = document.getElementById('pdf-page-info');
  const pdfZoomIn = document.getElementById('pdf-zoom-in');
  const pdfZoomOut = document.getElementById('pdf-zoom-out');
  const pdfModeToggle = document.getElementById('pdf-mode-toggle');
  const btnCopySelection = document.getElementById('btn-copy-selection');
  const btnPasteClipNotes = document.getElementById('btn-paste-clip-notes');
  const btnSendToNotes = document.getElementById('btn-send-to-notes');
  const btnOpenDriveExt = document.getElementById('btn-open-drive-ext');

  const gdriveNameInput = document.getElementById('gdrive-name-input');
  const gdriveUrlInput = document.getElementById('gdrive-url-input');
  const btnLoadGdrive = document.getElementById('btn-load-gdrive');

  let docs = [];
  let activeDocId = null;
  let pdfScale = 1.25;
  let pdfTextMode = false;

  function loadSavedDriveDocs() {
    try {
      const raw = localStorage.getItem(GDRIVE_STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : [];
      if (Array.isArray(saved)) {
        saved.forEach(item => {
          if (item && item.fileId && item.embedUrl) {
            docs.push(item);
          }
        });
      }
    } catch {
      // ignore storage errors
    }
  }

  function persistDriveDocs() {
    try {
      const driveOnly = docs.filter(d => d.type === 'gdrive');
      localStorage.setItem(GDRIVE_STORAGE_KEY, JSON.stringify(driveOnly));
    } catch {
      // ignore
    }
  }

  function parseGoogleDriveUrl(rawInput) {
    const str = String(rawInput || '').trim();
    if (!str) return null;

    // Google Docs: https://docs.google.com/document/d/<ID>/...
    let m = str.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]{10,})/);
    if (m) {
      return {
        fileId: m[1],
        kind: 'gdoc',
        embedUrl: `https://docs.google.com/document/d/${m[1]}/preview`,
        openUrl: `https://docs.google.com/document/d/${m[1]}/edit`
      };
    }

    // Google Sheets
    m = str.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,})/);
    if (m) {
      return {
        fileId: m[1],
        kind: 'gsheet',
        embedUrl: `https://docs.google.com/spreadsheets/d/${m[1]}/preview`,
        openUrl: `https://docs.google.com/spreadsheets/d/${m[1]}/edit`
      };
    }

    // Google Slides
    m = str.match(/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]{10,})/);
    if (m) {
      return {
        fileId: m[1],
        kind: 'gslides',
        embedUrl: `https://docs.google.com/presentation/d/${m[1]}/preview`,
        openUrl: `https://docs.google.com/presentation/d/${m[1]}/edit`
      };
    }

    // Google Drive file: /file/d/<ID>/... or ?id=<ID>
    m = str.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/)
      || str.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
    if (m) {
      return {
        fileId: m[1],
        kind: 'drive-file',
        embedUrl: `https://drive.google.com/file/d/${m[1]}/preview`,
        openUrl: `https://drive.google.com/file/d/${m[1]}/view`
      };
    }

    // Bare File ID (at least 15 valid ID characters, no spaces/slashes)
    if (/^[a-zA-Z0-9_-]{15,}$/.test(str)) {
      return {
        fileId: str,
        kind: 'drive-file',
        embedUrl: `https://drive.google.com/file/d/${str}/preview`,
        openUrl: `https://drive.google.com/file/d/${str}/view`
      };
    }

    return null;
  }

  function init() {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }

    loadSavedDriveDocs();
    renderDocList();

    fileInput.addEventListener('change', (e) => {
      handleFiles(e.target.files);
      fileInput.value = '';
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      handleFiles(e.dataTransfer.files);
    });

    btnLoadGdrive.addEventListener('click', loadFromGoogleDrive);
    gdriveUrlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        loadFromGoogleDrive();
      }
    });

    pdfPrev.addEventListener('click', () => changePdfPage(-1));
    pdfNext.addEventListener('click', () => changePdfPage(1));
    pdfZoomIn.addEventListener('click', () => {
      pdfScale = Math.min(2.6, pdfScale + 0.2);
      renderActiveDoc();
    });
    pdfZoomOut.addEventListener('click', () => {
      pdfScale = Math.max(0.6, pdfScale - 0.2);
      renderActiveDoc();
    });
    pdfModeToggle.addEventListener('click', () => {
      pdfTextMode = !pdfTextMode;
      pdfModeToggle.textContent = pdfTextMode ? '🖼️ Vista Pagina PDF' : '📝 Testo Selezionabile';
      renderActiveDoc();
    });

    btnCopySelection.addEventListener('click', copySelection);
    btnPasteClipNotes.addEventListener('click', pasteClipboardToNotes);
    btnSendToNotes.addEventListener('click', sendSelectionToNotes);
  }

  function loadFromGoogleDrive() {
    const rawUrl = gdriveUrlInput.value.trim();
    const parsed = parseGoogleDriveUrl(rawUrl);
    if (!parsed) {
      window.App.toast('Link Google Drive non riconosciuto. Incolla un link drive.google.com/file/d/... o docs.google.com/...');
      return;
    }

    const customName = gdriveNameInput.value.trim();
    const defaultLabel = parsed.kind === 'gdoc'
      ? `Google Doc (${parsed.fileId.slice(0, 8)}…)`
      : `Drive PDF/File (${parsed.fileId.slice(0, 8)}…)`;
    const name = customName || defaultLabel;

    // Avoid duplicate if same fileId already added
    const existing = docs.find(d => d.type === 'gdrive' && d.fileId === parsed.fileId);
    if (existing) {
      if (customName) existing.name = customName;
      activeDocId = existing.id;
      persistDriveDocs();
      renderDocList();
      renderActiveDoc();
      window.App.toast(`Documento Drive aperto: ${existing.name}`);
      return;
    }

    const id = 'gdrive_' + Date.now();
    docs.unshift({
      id,
      name,
      type: 'gdrive',
      kind: parsed.kind,
      fileId: parsed.fileId,
      embedUrl: parsed.embedUrl,
      openUrl: parsed.openUrl
    });

    activeDocId = id;
    gdriveNameInput.value = '';
    gdriveUrlInput.value = '';
    persistDriveDocs();
    renderDocList();
    renderActiveDoc();
    window.App.toast(`Caricato da Google Drive: ${name}`);
  }

  async function handleFiles(fileList) {
    if (!fileList || fileList.length === 0) return;

    for (const file of Array.from(fileList)) {
      const id = 'doc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

      if (isPdf) {
        if (!window.pdfjsLib) {
          window.App.toast('PDF.js richiede connessione internet per il caricamento della libreria.');
          continue;
        }
        try {
          const arrayBuffer = await file.arrayBuffer();
          const pdfDoc = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          docs.push({
            id,
            name: file.name,
            type: 'pdf',
            pdfDoc,
            currentPage: 1,
            numPages: pdfDoc.numPages
          });
          activeDocId = id;
          window.App.toast(`PDF caricato: ${file.name} (${pdfDoc.numPages} pagine)`);
        } catch (err) {
          console.error(err);
          window.App.toast(`Impossibile aprire il PDF: ${file.name}`);
        }
      } else {
        const text = await file.text();
        docs.push({
          id,
          name: file.name,
          type: 'text',
          content: text
        });
        activeDocId = id;
        window.App.toast(`Documento caricato: ${file.name}`);
      }
    }

    renderDocList();
    renderActiveDoc();
  }

  function renderDocList() {
    if (docs.length === 0) {
      docListEl.innerHTML = `<p class="empty-msg">Nessun documento caricato. Carica un file dal PC o incolla un link Google Drive qui sopra.</p>`;
      return;
    }

    docListEl.innerHTML = '';
    docs.forEach(d => {
      const icon = d.type === 'gdrive' ? '☁️' : d.type === 'pdf' ? '📕' : '📄';
      const item = document.createElement('div');
      item.className = `doc-item${d.id === activeDocId ? ' active' : ''}`;
      item.innerHTML = `
        <span class="doc-item-name" title="${escapeHtml(d.name)}">${icon} ${escapeHtml(d.name)}</span>
        <button type="button" class="doc-remove" title="Rimuovi">&times;</button>
      `;
      item.addEventListener('click', (e) => {
        if (e.target.closest('.doc-remove')) return;
        activeDocId = d.id;
        renderDocList();
        renderActiveDoc();
      });
      item.querySelector('.doc-remove').addEventListener('click', () => {
        docs = docs.filter(x => x.id !== d.id);
        if (activeDocId === d.id) {
          activeDocId = docs[0]?.id || null;
        }
        persistDriveDocs();
        renderDocList();
        renderActiveDoc();
      });
      docListEl.appendChild(item);
    });
  }

  function changePdfPage(delta) {
    const doc = docs.find(d => d.id === activeDocId);
    if (!doc || doc.type !== 'pdf') return;
    const next = doc.currentPage + delta;
    if (next >= 1 && next <= doc.numPages) {
      doc.currentPage = next;
      renderActiveDoc();
    }
  }

  async function renderActiveDoc() {
    const doc = docs.find(d => d.id === activeDocId);
    if (!doc) {
      activeTitleEl.textContent = 'Nessun documento aperto';
      pdfControls.hidden = true;
      btnOpenDriveExt.hidden = true;
      readerStage.innerHTML = `
        <div class="reader-placeholder">
          <span>📖</span>
          <p>Seleziona o carica un PDF, un file di testo dal PC o un link Google Drive per iniziare la lettura.</p>
        </div>
      `;
      return;
    }

    activeTitleEl.textContent = doc.name;

    if (doc.type === 'gdrive') {
      pdfControls.hidden = true;
      btnOpenDriveExt.hidden = false;
      btnOpenDriveExt.href = doc.openUrl;
      readerStage.innerHTML = `
        <div class="gdrive-iframe-wrap">
          <div class="gdrive-tip-bar">
            ☁️ <strong>Documento Google Drive</strong> — Seleziona qualsiasi parte di testo nel riquadro qui sotto, premi <code>Ctrl+C</code> e poi clicca <strong>"📥 Incolla Copiato → Appunti"</strong> in alto per trasferirlo subito in <em>Appunti &amp; Miscele</em>.
          </div>
          <iframe class="gdrive-iframe" src="${escapeHtml(doc.embedUrl)}" allow="autoplay" title="${escapeHtml(doc.name)}"></iframe>
        </div>
      `;
      return;
    }

    btnOpenDriveExt.hidden = true;

    if (doc.type === 'text') {
      pdfControls.hidden = true;
      readerStage.innerHTML = `<pre class="text-doc-content">${escapeHtml(doc.content)}</pre>`;
      return;
    }

    // Local PDF rendering
    pdfControls.hidden = false;
    pdfPageInfo.textContent = `${doc.currentPage} / ${doc.numPages}`;
    pdfPrev.disabled = doc.currentPage <= 1;
    pdfNext.disabled = doc.currentPage >= doc.numPages;

    const page = await doc.pdfDoc.getPage(doc.currentPage);

    if (pdfTextMode) {
      const textContent = await page.getTextContent();
      let lines = [];
      let lastY = null;
      let currentLine = [];
      for (const item of textContent.items) {
        const y = Math.round(item.transform[5]);
        if (lastY !== null && Math.abs(y - lastY) > 4) {
          lines.push(currentLine.join(' '));
          currentLine = [];
        }
        currentLine.push(item.str);
        lastY = y;
      }
      if (currentLine.length) lines.push(currentLine.join(' '));
      readerStage.innerHTML = `
        <div class="muted" style="font-size:12px;margin-bottom:10px;">Testo estratto da Pagina ${doc.currentPage} — seleziona qualsiasi riga per copiare o inviare negli Appunti:</div>
        <pre class="text-doc-content">${escapeHtml(lines.join('\n'))}</pre>
      `;
      return;
    }

    // Canvas + Selectable Text Layer
    const viewport = page.getViewport({ scale: pdfScale });
    readerStage.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.className = 'pdf-page-wrapper';
    wrapper.style.width = `${viewport.width}px`;
    wrapper.style.height = `${viewport.height}px`;

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    wrapper.appendChild(canvas);

    const textLayerDiv = document.createElement('div');
    textLayerDiv.className = 'pdf-text-layer';
    wrapper.appendChild(textLayerDiv);

    readerStage.appendChild(wrapper);

    await page.render({
      canvasContext: canvas.getContext('2d'),
      viewport
    }).promise;

    const textContent = await page.getTextContent();
    textContent.items.forEach(item => {
      if (!item.str) return;
      const tx = window.pdfjsLib.Util.transform(viewport.transform, item.transform);
      const span = document.createElement('span');
      span.textContent = item.str;
      const fontHeight = Math.hypot(tx[2], tx[3]);
      span.style.left = `${tx[4]}px`;
      span.style.top = `${tx[5] - fontHeight}px`;
      span.style.fontSize = `${fontHeight}px`;
      span.style.fontFamily = 'sans-serif';
      textLayerDiv.appendChild(span);
    });
  }

  function getSelectedReaderText() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return '';
    return sel.toString().trim();
  }

  async function copySelection() {
    const text = getSelectedReaderText();
    if (!text) {
      window.App.toast('Seleziona prima una parte di testo con il mouse.');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      window.App.toast('Selezione copiata negli appunti!');
    } catch {
      document.execCommand('copy');
      window.App.toast('Selezione copiata!');
    }
  }

  async function pasteClipboardToNotes() {
    try {
      const clip = (await navigator.clipboard.readText() || '').trim();
      if (!clip) {
        window.App.toast('Gli appunti di sistema sono vuoti. Copia prima il testo (Ctrl+C).');
        return;
      }
      const doc = docs.find(d => d.id === activeDocId);
      const sourceTag = doc ? `[Da: ${doc.name}]\n` : '';
      window.NotesApp.sendSnippetToNotes(doc ? `Appunti da ${doc.name}` : 'Appunto da Google Drive', sourceTag + clip);
    } catch {
      window.App.toast('Permesso appunti negato dal browser: apri la scheda Appunti e premi Ctrl+V.');
    }
  }

  function sendSelectionToNotes() {
    const text = getSelectedReaderText();
    if (!text) {
      const doc = docs.find(d => d.id === activeDocId);
      if (doc && doc.type === 'gdrive') {
        pasteClipboardToNotes();
        return;
      }
      window.App.toast('Evidenzia prima il testo da inviare negli Appunti.');
      return;
    }
    const doc = docs.find(d => d.id === activeDocId);
    const sourceTag = doc ? `[Da: ${doc.name}]\n` : '';
    window.NotesApp.sendSnippetToNotes(doc ? `Appunti da ${doc.name}` : 'Appunto da documento', sourceTag + text);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return { init };
})();
