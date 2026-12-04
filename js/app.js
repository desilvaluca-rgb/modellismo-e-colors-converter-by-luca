/**
 * ModelColor Pro — Main Application Controller
 */

window.App = (function () {
  const navTabs = document.querySelectorAll('.nav-tab');
  const panels = document.querySelectorAll('.tab-panel');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function switchTab(tabName) {
    navTabs.forEach(btn => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    panels.forEach(p => {
      p.classList.toggle('active', p.id === `tab-${tabName}`);
    });
  }

  function openDilutionFor(dilType, colorLabel) {
    window.DilutionApp.setPaintType(dilType, colorLabel);
    switchTab('dilution');
    toast(`Calcolatore impostato per ${colorLabel}`);
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  function init() {
    navTabs.forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    window.AuthApp.init();
    window.ConverterApp.init();
    window.DilutionApp.init();
    window.NotesApp.init();
    window.ReaderApp.init();
  }

  document.addEventListener('DOMContentLoaded', init);

  return { switchTab, openDilutionFor, toast };
})();
