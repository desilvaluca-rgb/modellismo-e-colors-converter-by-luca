/**
 * ModelColor Pro — Document, PDF & Google Drive Consultation Reader
 * Persistent Archive powered by BOTH IndexedDB (for full PDFs, text files & Drive docs)
 * AND localStorage mirror (for instant Google Drive link recovery).
 */

window.ReaderApp = (function () {
  const GDRIVE_STORAGE_KEY = 'modelcolor_gdrive_docs_v1';
  const ACTIVE_DOC_KEY = 'modelcolor_active_doc_v1';
  const IDB_NAME = 'ModelColorArchiveDB';
  const IDB_STORE = 'documents';
  const IDB_VERSION = 1;

  const dropzone = document.getElementById('doc-dropzone');
  const fileInput = document.getElementById('doc-file-input');
  const docListEl = document.getElementById('doc-list');
  const docCountBadge = document.getElementById('doc-count-badge');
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
  const btnExportDocs = document.getElementById('btn-export-docs');
  const importDocsInput = document.getElementById('import-docs-input');

  const gdriveNameInput = document.getElementById('gdrive-name-input');
  const gdriveUrlInput = document.getElementById('gdrive-url-input');
  const btnLoadGdrive = document.getElementById('btn-load-gdrive');

  let docs = [];
  let activeDocId = null;
  let pdfScale = 1.25;
  let pdfTextMode = false;
  let idbPromise = null;

  // ==================== IndexedDB Persistence ====================
  function openArchiveDb() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise((resolve) => {
      if (!window.indexedDB) {
        resolve(null);
        return;
      }
      try {
        const req = indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return idbPromise;
  }

  async function idbPutDoc(record) {
    const db = await openArchiveDb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(record);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  async function idbDeleteDoc(id) {
    const db = await openArchiveDb();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  async function idbGetAllDocs() {
    const db = await openArchiveDb();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  }

  // ==================== Dual Persistence (localStorage + IndexedDB) ====================
  function persistDriveMirror() {
    let ok = false;
    try {
      const driveOnly = docs
        .filter(d => d.type === 'gdrive')
        .map(d => ({
          id: d.id,
          name: d.name,
          type: 'gdrive',
          kind: d.kind,
          fileId: d.fileId,
          embedUrl: d.embedUrl,
          openUrl: d.openUrl,
          savedAt: d.savedAt || Date.now()
        }));
      localStorage.setItem(GDRIVE_STORAGE_KEY, JSON.stringify(driveOnly));
      if (activeDocId) {
        localStorage.setItem(ACTIVE_DOC_KEY, activeDocId);
      } else {
        localStorage.removeItem(ACTIVE_DOC_KEY);
      }
      ok = true;
    } catch (err) {
      console.warn('localStorage persist warning:', err);
    }
    return ok;
  }

  async function saveDocToArchive(doc) {
    const lsOk = persistDriveMirror();
    let record = null;
    if (doc.type === 'gdrive') {
      record = {
        id: doc.id,
        name: doc.name,
        type: 'gdrive',
        kind: doc.kind,
        fileId: doc.fileId,
        embedUrl: doc.embedUrl,
        openUrl: doc.openUrl,
        savedAt: doc.savedAt || Date.now()
      };
    } else if (doc.type === 'text') {
      record = {
        id: doc.id,
        name: doc.name,
        type: 'text',
        content: doc.content,
        savedAt: doc.savedAt || Date.now()
      };
    } else if (doc.type === 'pdf' && doc.rawBytes) {
      record = {
        id: doc.id,
        name: doc.name,
        type: 'pdf',
        rawBytes: doc.rawBytes,
        savedAt: doc.savedAt || Date.now()
      };
    }
    const idbOk = record ? await idbPutDoc(record) : false;
    return lsOk || idbOk;
  }

  async function restoreArchive() {
    const byId = new Map();

    // 1. Load from localStorage mirror first (fast, synchronous)
    try {
      const raw = localStorage.getItem(GDRIVE_STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : [];
      if (Array.isArray(saved)) {
        saved.forEach(item => {
          if (item && item.fileId && item.embedUrl) {
            const id = item.id || ('gdrive_' + item.fileId);
            byId.set(id, { ...item, id, type: 'gdrive' });
          }
        });
      }
    } catch {
      // ignore
    }

    // 2. Load from IndexedDB (includes Drive docs, local text files, and local PDFs)
    const idbItems = await idbGetAllDocs();
    for (const item of idbItems) {
      if (!item || !item.id) continue;
      if (item.type === 'gdrive' && item.fileId && item.embedUrl) {
        byId.set(item.id, item);
      } else if (item.type === 'text' && typeof item.content === 'string') {
        byId.set(item.id, item);
      } else if (item.type === 'pdf' && item.rawBytes) {
        byId.set(item.id, {
          id: item.id,
          name: item.name,
          type: 'pdf',
          rawBytes: item.rawBytes,
          pdfDoc: null,
          currentPage: 1,
          numPages: 0,
          savedAt: item.savedAt || 0
        });
      }
    }

    docs = Array.from(byId.values()).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));

    // Sync Drive docs back into both stores so they stay aligned
    persistDriveMirror();

    // Restore last opened document automatically
    try {
      const lastId = localStorage.getItem(ACTIVE_DOC_KEY);
      if (lastId && docs.some(d => d.id === lastId)) {
        activeDocId = lastId;
      } else if (docs.length > 0) {
        activeDocId = docs[0].id;
      }
    } catch {
      if (docs.length > 0) activeDocId = docs[0].id;
    }

    renderDocList();
    if (activeDocId) {
      renderActiveDoc();
    }
  }

  // ==================== Google Drive URL Parser ====================
  function parseGoogleDriveUrl(rawInput) {
    const str = String(rawInput || '').trim();
    if (!str) return null;

    // Google Docs (supports /u/0/ multi-account URLs)
    let m = str.match(/docs\.google\.com\/document\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/);
    if (m) {
      return {
        fileId: m[1],
        kind: 'gdoc',
        embedUrl: `https://docs.google.com/document/d/${m[1]}/preview`,
        openUrl: `https://docs.google.com/document/d/${m[1]}/edit`
      };
    }

    // Google Sheets
    m = str.match(/docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/);
    if (m) {
      return {
        fileId: m[1],
        kind: 'gsheet',
        embedUrl: `https://docs.google.com/spreadsheets/d/${m[1]}/preview`,
        openUrl: `https://docs.google.com/spreadsheets/d/${m[1]}/edit`
      };
    }

    // Google Slides
    m = str.match(/docs\.google\.com\/presentation\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/);
    if (m) {
      return {
        fileId: m[1],
        kind: 'gslides',
        embedUrl: `https://docs.google.com/presentation/d/${m[1]}/preview`,
        openUrl: `https://docs.google.com/presentation/d/${m[1]}/edit`
      };
    }

    // Google Drive file (/file/d/<ID>, /file/u/0/d/<ID>, ?id=<ID>)
    m = str.match(/drive\.google\.com\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/)
      || str.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
    if (m) {
      return {
        fileId: m[1],
        kind: 'drive-file',
        embedUrl: `https://drive.google.com/file/d/${m[1]}/preview`,
        openUrl: `https://drive.google.com/file/d/${m[1]}/view`
      };
    }

    // Bare File ID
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

    restoreArchive();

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

    if (btnExportDocs) {
      btnExportDocs.addEventListener('click', exportDriveArchiveJson);
    }
    if (importDocsInput) {
      importDocsInput.addEventListener('change', importDriveArchiveJson);
    }
  }

  async function loadFromGoogleDrive() {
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

    const existing = docs.find(d => d.type === 'gdrive' && d.fileId === parsed.fileId);
    if (existing) {
      if (customName) existing.name = customName;
      existing.savedAt = Date.now();
      activeDocId = existing.id;
      await saveDocToArchive(existing);
      renderDocList();
      renderActiveDoc();
      window.App.toast(`Documento Drive aggiornato in archivio: ${existing.name}`);
      return;
    }

    const newDoc = {
      id: 'gdrive_' + Date.now(),
      name,
      type: 'gdrive',
      kind: parsed.kind,
      fileId: parsed.fileId,
      embedUrl: parsed.embedUrl,
      openUrl: parsed.openUrl,
      savedAt: Date.now()
    };

    docs.unshift(newDoc);
    activeDocId = newDoc.id;
    gdriveNameInput.value = '';
    gdriveUrlInput.value = '';

    const saved = await saveDocToArchive(newDoc);
    renderDocList();
    renderActiveDoc();
    window.App.toast(saved
      ? `Salvato in archivio: ${name}`
      : `Aperto ${name} (attenzione: memoria browser bloccata in modalità privata)`);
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
          const rawCopy = arrayBuffer.slice(0);
          const pdfDoc = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          const docObj = {
            id,
            name: file.name,
            type: 'pdf',
            rawBytes: rawCopy,
            pdfDoc,
            currentPage: 1,
            numPages: pdfDoc.numPages,
            savedAt: Date.now()
          };
          docs.unshift(docObj);
          activeDocId = id;
          await saveDocToArchive(docObj);
          window.App.toast(`PDF salvato in archivio: ${file.name} (${pdfDoc.numPages} pagine)`);
        } catch (err) {
          console.error(err);
          window.App.toast(`Impossibile aprire il PDF: ${file.name}`);
        }
      } else {
        const text = await file.text();
        const docObj = {
          id,
          name: file.name,
          type: 'text',
          content: text,
          savedAt: Date.now()
        };
        docs.unshift(docObj);
        activeDocId = id;
        await saveDocToArchive(docObj);
        window.App.toast(`Documento salvato in archivio: ${file.name}`);
      }
    }

    renderDocList();
    renderActiveDoc();
  }

  function exportDriveArchiveJson() {
    const driveOnly = docs.filter(d => d.type === 'gdrive').map(d => ({
      name: d.name,
      kind: d.kind,
      fileId: d.fileId,
      embedUrl: d.embedUrl,
      openUrl: d.openUrl
    }));
    if (driveOnly.length === 0) {
      window.App.toast('Nessun documento Google Drive in archivio da esportare.');
      return;
    }
    const blob = new Blob([JSON.stringify(driveOnly, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `archivio_drive_modellismo_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.App.toast(`Esportati ${driveOnly.length} link Drive (.JSON)`);
  }

  function importDriveArchiveJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed)) throw new Error('Formato non valido');
        let added = 0;
        for (const item of parsed) {
          if (item && item.fileId && item.embedUrl && !docs.some(d => d.fileId === item.fileId)) {
            const docObj = {
              id: 'gdrive_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
              name: item.name || `Drive File (${item.fileId.slice(0, 8)}…)`,
              type: 'gdrive',
              kind: item.kind || 'drive-file',
              fileId: item.fileId,
              embedUrl: item.embedUrl,
              openUrl: item.openUrl || `https://drive.google.com/file/d/${item.fileId}/view`,
              savedAt: Date.now()
            };
            docs.unshift(docObj);
            await saveDocToArchive(docObj);
            added++;
          }
        }
        renderDocList();
        window.App.toast(`Importati ${added} documenti Drive in archivio!`);
      } catch {
        window.App.toast('Errore: file JSON non valido.');
      }
      importDocsInput.value = '';
    };
    reader.readAsText(file);
  }

  function renderDocList() {
    if (docCountBadge) {
      docCountBadge.textContent = docs.length;
    }
    if (docs.length === 0) {
      docListEl.innerHTML = `<p class="empty-msg">Nessun documento in archivio. Carica un file dal PC o incolla un link Google Drive qui sopra.</p>`;
      return;
    }

    docListEl.innerHTML = '';
    docs.forEach(d => {
      const icon = d.type === 'gdrive' ? '☁️' : d.type === 'pdf' ? '📕' : '📄';
      const item = document.createElement('div');
      item.className = `doc-item${d.id === activeDocId ? ' active' : ''}`;
      item.innerHTML = `
        <span class="doc-item-name" title="${escapeHtml(d.name)}">${icon} ${escapeHtml(d.name)}</span>
        <div class="doc-item-actions">
          <button type="button" class="doc-action-btn doc-rename" title="Rinomina">✏️</button>
          <button type="button" class="doc-action-btn doc-remove" title="Rimuovi dall'archivio">&times;</button>
        </div>
      `;
      item.addEventListener('click', (e) => {
        if (e.target.closest('.doc-action-btn')) return;
        activeDocId = d.id;
        persistDriveMirror();
        renderDocList();
        renderActiveDoc();
      });
      item.querySelector('.doc-rename').addEventListener('click', async () => {
        const nextName = prompt('Nuovo nome per questo documento in archivio:', d.name);
        if (nextName && nextName.trim()) {
          d.name = nextName.trim();
          await saveDocToArchive(d);
          renderDocList();
          if (activeDocId === d.id) activeTitleEl.textContent = d.name;
          window.App.toast('Nome aggiornato in archivio!');
        }
      });
      item.querySelector('.doc-remove').addEventListener('click', async () => {
        docs = docs.filter(x => x.id !== d.id);
        if (activeDocId === d.id) {
          activeDocId = docs[0]?.id || null;
        }
        await idbDeleteDoc(d.id);
        persistDriveMirror();
        renderDocList();
        renderActiveDoc();
        window.App.toast('Documento rimosso dall\'archivio');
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
            ☁️ <strong>Documento Google Drive salvato in archivio</strong> — Seleziona qualsiasi parte di testo qui sotto, premi <code>Ctrl+C</code> e clicca <strong>"📥 Incolla Copiato → Appunti"</strong> per trasferirlo subito in <em>Appunti &amp; Miscele</em>.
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

    // Local PDF rendering (lazy-load PDF.js document from archived rawBytes if restored from IndexedDB)
    if (!doc.pdfDoc && doc.rawBytes) {
      if (!window.pdfjsLib) {
        readerStage.innerHTML = `<div class="reader-placeholder"><p>PDF.js non disponibile offline.</p></div>`;
        return;
      }
      const copy = doc.rawBytes.slice(0);
      doc.pdfDoc = await window.pdfjsLib.getDocument({ data: copy }).promise;
      doc.numPages = doc.pdfDoc.numPages;
      doc.currentPage = doc.currentPage || 1;
    }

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
