/**
 * ModelColor Pro — Notes & Custom Mixes Module
 * Full CRUD with Save, Delete, Copy, Paste, Clear, Export (.txt/.json), Import (.json)
 * Persisted in localStorage.
 */

window.NotesApp = (function () {
  const STORAGE_KEY = 'modelcolor_notes_v1';

  const notesListEl = document.getElementById('notes-list');
  const notesSearchEl = document.getElementById('notes-search');
  const notesCountBadge = document.getElementById('notes-count-badge');

  const titleInput = document.getElementById('note-title');
  const categorySelect = document.getElementById('note-category');
  const colorInput = document.getElementById('note-color');
  const bodyTextarea = document.getElementById('note-body');
  const statusEl = document.getElementById('note-status');
  const charCountEl = document.getElementById('note-char-count');

  const btnNew = document.getElementById('btn-new-note');
  const btnSave = document.getElementById('btn-note-save');
  const btnCopy = document.getElementById('btn-note-copy');
  const btnPaste = document.getElementById('btn-note-paste');
  const btnExportSingle = document.getElementById('btn-note-export');
  const btnClear = document.getElementById('btn-note-clear');
  const btnDelete = document.getElementById('btn-note-delete');
  const btnExportAllTxt = document.getElementById('btn-export-all-txt');
  const btnExportAllJson = document.getElementById('btn-export-all-json');
  const importInput = document.getElementById('import-notes-input');

  let notes = [];
  let activeId = null;

  function loadNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      notes = raw ? JSON.parse(raw) : [];
    } catch {
      notes = [];
    }
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    notesCountBadge.textContent = notes.length;
  }

  function init() {
    loadNotes();
    notesCountBadge.textContent = notes.length;
    renderList();

    notesSearchEl.addEventListener('input', renderList);
    bodyTextarea.addEventListener('input', updateCharCount);

    btnNew.addEventListener('click', () => {
      activeId = null;
      titleInput.value = '';
      bodyTextarea.value = '';
      categorySelect.value = 'Acrilico non ad acqua';
      colorInput.value = '#4a5d3f';
      btnDelete.disabled = true;
      statusEl.textContent = 'Nuova miscela / nota';
      updateCharCount();
      renderList();
      titleInput.focus();
    });

    btnSave.addEventListener('click', saveCurrentNote);
    btnDelete.addEventListener('click', deleteCurrentNote);
    btnCopy.addEventListener('click', copyCurrentNote);
    btnPaste.addEventListener('click', pasteIntoNote);
    btnExportSingle.addEventListener('click', exportSingleNote);
    btnClear.addEventListener('click', () => {
      titleInput.value = '';
      bodyTextarea.value = '';
      updateCharCount();
      window.App.toast('Campi svuotati');
    });

    btnExportAllTxt.addEventListener('click', exportAllTxt);
    btnExportAllJson.addEventListener('click', exportAllJson);
    importInput.addEventListener('change', importNotesJson);

    updateCharCount();
  }

  function updateCharCount() {
    charCountEl.textContent = `${bodyTextarea.value.length} caratteri`;
  }

  function saveCurrentNote() {
    const title = titleInput.value.trim();
    const body = bodyTextarea.value.trim();
    if (!title && !body) {
      window.App.toast('Inserisci almeno un nome colore o del testo prima di salvare.');
      return;
    }

    const now = new Date().toLocaleString('it-IT');
    if (activeId) {
      const idx = notes.findIndex(n => n.id === activeId);
      if (idx !== -1) {
        notes[idx] = {
          ...notes[idx],
          title: title || 'Senza titolo',
          category: categorySelect.value,
          color: colorInput.value,
          body,
          updatedAt: now
        };
      }
    } else {
      const newNote = {
        id: 'note_' + Date.now(),
        title: title || 'Miscela senza nome',
        category: categorySelect.value,
        color: colorInput.value,
        body,
        createdAt: now,
        updatedAt: now
      };
      notes.unshift(newNote);
      activeId = newNote.id;
    }

    persist();
    btnDelete.disabled = false;
    statusEl.textContent = `Salvato il ${now}`;
    renderList();
    window.App.toast('Miscela / nota salvata!');
  }

  function deleteCurrentNote() {
    if (!activeId) return;
    if (!confirm('Vuoi eliminare definitivamente questa nota/miscela?')) return;
    notes = notes.filter(n => n.id !== activeId);
    activeId = null;
    titleInput.value = '';
    bodyTextarea.value = '';
    btnDelete.disabled = true;
    statusEl.textContent = 'Nota eliminata';
    persist();
    renderList();
    updateCharCount();
    window.App.toast('Nota eliminata');
  }

  async function copyCurrentNote() {
    const text = [
      titleInput.value.trim() ? `COLORE / MISCELA: ${titleInput.value.trim()}` : '',
      `CATEGORIA: ${categorySelect.value}`,
      '',
      bodyTextarea.value
    ].join('\n').trim();

    if (!text) {
      window.App.toast('Nulla da copiare');
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      window.App.toast('Copiato negli appunti di sistema!');
    } catch {
      bodyTextarea.select();
      document.execCommand('copy');
      window.App.toast('Testo copiato!');
    }
  }

  async function pasteIntoNote() {
    try {
      const clip = await navigator.clipboard.readText();
      if (!clip) {
        window.App.toast('Appunti vuoti');
        return;
      }
      insertAtCursor(bodyTextarea, clip);
      updateCharCount();
      window.App.toast('Testo incollato!');
    } catch {
      window.App.toast('Usa Ctrl+V nel campo di testo per incollare (permesso browser richiesto).');
      bodyTextarea.focus();
    }
  }

  function insertAtCursor(el, text) {
    const start = el.selectionStart || el.value.length;
    const end = el.selectionEnd || el.value.length;
    el.value = el.value.slice(0, start) + text + el.value.slice(end);
    el.selectionStart = el.selectionEnd = start + text.length;
    el.focus();
  }

  function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportSingleNote() {
    const title = titleInput.value.trim() || 'miscela_colore';
    const content = [
      `NOME COLORE / MISCELA: ${title}`,
      `CATEGORIA: ${categorySelect.value}`,
      `DATA ESPORTAZIONE: ${new Date().toLocaleString('it-IT')}`,
      '========================================',
      bodyTextarea.value
    ].join('\n');
    const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40) || 'nota';
    downloadFile(`${safeName}.txt`, content);
    window.App.toast('Nota esportata (.txt)');
  }

  function exportAllTxt() {
    if (notes.length === 0) {
      window.App.toast('Nessuna nota salvata da esportare');
      return;
    }
    const content = notes.map((n, i) => [
      `[${i + 1}] ${n.title}`,
      `Categoria: ${n.category} | Aggiornata: ${n.updatedAt}`,
      '----------------------------------------',
      n.body,
      '\n'
    ].join('\n')).join('\n');
    downloadFile(`miscele_modellismo_${new Date().toISOString().slice(0,10)}.txt`, content);
    window.App.toast('Tutte le note esportate in .TXT');
  }

  function exportAllJson() {
    downloadFile(
      `backup_miscele_modellismo_${new Date().toISOString().slice(0,10)}.json`,
      JSON.stringify(notes, null, 2),
      'application/json'
    );
    window.App.toast('Backup JSON esportato');
  }

  function importNotesJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed)) throw new Error('Formato non valido');
        const existingIds = new Set(notes.map(n => n.id));
        let added = 0;
        parsed.forEach(item => {
          if (item && (item.title || item.body)) {
            const id = item.id && !existingIds.has(item.id) ? item.id : 'note_' + Date.now() + '_' + Math.random().toString(36).slice(2,6);
            notes.unshift({
              id,
              title: item.title || 'Importata',
              category: item.category || 'Miscela Mista / Nota',
              color: item.color || '#4a5d3f',
              body: item.body || '',
              createdAt: item.createdAt || new Date().toLocaleString('it-IT'),
              updatedAt: item.updatedAt || new Date().toLocaleString('it-IT')
            });
            added++;
          }
        });
        persist();
        renderList();
        window.App.toast(`Importate ${added} note!`);
      } catch {
        window.App.toast('Errore: il file JSON non è valido.');
      }
      importInput.value = '';
    };
    reader.readAsText(file);
  }

  function selectNote(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;
    activeId = note.id;
    titleInput.value = note.title;
    categorySelect.value = note.category;
    colorInput.value = note.color || '#4a5d3f';
    bodyTextarea.value = note.body;
    btnDelete.disabled = false;
    statusEl.textContent = `Ultima modifica: ${note.updatedAt}`;
    updateCharCount();
    renderList();
  }

  function renderList() {
    const q = notesSearchEl.value.trim().toLowerCase();
    const filtered = notes.filter(n =>
      !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q) || n.category.toLowerCase().includes(q)
    );

    if (filtered.length === 0) {
      notesListEl.innerHTML = `<p class="empty-msg">${notes.length === 0 ? 'Nessuna miscela salvata. Crea la prima nota qui a destra!' : 'Nessuna nota corrisponde alla ricerca.'}</p>`;
      return;
    }

    notesListEl.innerHTML = '';
    filtered.forEach(n => {
      const item = document.createElement('div');
      item.className = `note-item${n.id === activeId ? ' active' : ''}`;
      item.innerHTML = `
        <span class="note-dot" style="background:${n.color || '#4a5d3f'};"></span>
        <div class="note-item-info">
          <div class="note-item-title">${escapeHtml(n.title)}</div>
          <div class="note-item-meta">${escapeHtml(n.category)} &bull; ${escapeHtml(n.updatedAt)}</div>
        </div>
      `;
      item.addEventListener('click', () => selectNote(n.id));
      notesListEl.appendChild(item);
    });
  }

  // Called by Converter, Dilution, or Document Reader
  function sendSnippetToNotes(suggestedTitle, text, hexColor) {
    if (!titleInput.value.trim() && suggestedTitle) {
      titleInput.value = suggestedTitle;
    }
    if (hexColor) {
      colorInput.value = hexColor;
    }
    const prefix = bodyTextarea.value.trim() ? '\n\n' : '';
    bodyTextarea.value += prefix + text;
    updateCharCount();
    window.App.switchTab('notes');
    bodyTextarea.focus();
    window.App.toast('Testo inserito negli Appunti! Clicca "Salva" per memorizzare.');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  return { init, sendSnippetToNotes };
})();
