/**
 * ModelColor Pro — Document & PDF Consultation Reader
 * Allows loading any local PDF or text document (.txt, .md, .csv, .json, .html, .log, .xml),
 * reading it comfortably, selecting text, copying it, or sending it directly to Notes.
 */

window.ReaderApp = (function () {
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
  const btnSendToNotes = document.getElementById('btn-send-to-notes');

  let docs = [];
  let activeDocId = null;
  let pdfScale = 1.25;
  let pdfTextMode = false;

  function init() {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }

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
    btnSendToNotes.addEventListener('click', sendSelectionToNotes);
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
      docListEl.innerHTML = `<p class="empty-msg">Nessun documento caricato. Carica un PDF o un foglio di testo qui sopra.</p>`;
      return;
    }

    docListEl.innerHTML = '';
    docs.forEach(d => {
      const item = document.createElement('div');
      item.className = `doc-item${d.id === activeDocId ? ' active' : ''}`;
      item.innerHTML = `
        <span class="doc-item-name" title="${escapeHtml(d.name)}">${d.type === 'pdf' ? '📕' : '📄'} ${escapeHtml(d.name)}</span>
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
      readerStage.innerHTML = `
        <div class="reader-placeholder">
          <span>📖</span>
          <p>Seleziona o carica un PDF o un documento di testo per iniziare la lettura.</p>
        </div>
      `;
      return;
    }

    activeTitleEl.textContent = doc.name;

    if (doc.type === 'text') {
      pdfControls.hidden = true;
      readerStage.innerHTML = `<pre class="text-doc-content">${escapeHtml(doc.content)}</pre>`;
      return;
    }

    // PDF rendering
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

    // Render selectable text spans aligned over canvas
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

  function sendSelectionToNotes() {
    const text = getSelectedReaderText();
    if (!text) {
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
      .replace(/>/g, '&gt;');
  }

  return { init };
})();
