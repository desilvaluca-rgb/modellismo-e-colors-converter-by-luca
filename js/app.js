/**
 * ModelColor Pro — Main Application Controller
 */

window.App = (function () {
  const navTabs = document.querySelectorAll('.nav-tab');
  const panels = document.querySelectorAll('.tab-panel');
  const toastEl = document.getElementById('toast');
  const THEME_KEY = 'modelcolor_theme_v1';
  let toastTimer = null;

  function applyTheme(theme) {
    const isLight = theme === 'light';
    if (isLight) {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    document.querySelectorAll('.btn-theme-toggle').forEach(btn => {
      btn.textContent = isLight ? '🌙 Scura' : '☀️ Chiara';
      btn.title = isLight ? 'Passa alla modalità scura' : 'Passa alla modalità chiara';
    });
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(saved);
    document.querySelectorAll('.btn-theme-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = current === 'light' ? 'dark' : 'light';
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
        toast(next === 'light' ? 'Modalità Chiara attivata ☀️' : 'Modalità Scura attivata 🌙');
      });
    });
  }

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

  function initPwa() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    const installBtn = document.getElementById('btn-install-pwa');
    let deferredPrompt = null;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });

    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          toast('App installata sulla schermata Home! 📲');
        }
        deferredPrompt = null;
        installBtn.hidden = true;
      });
    }

    window.addEventListener('appinstalled', () => {
      if (installBtn) installBtn.hidden = true;
      toast('ModelColor installata come App! 🎉');
    });
  }

  function init() {
    initTheme();
    initPwa();
    navTabs.forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    window.AuthApp.init();
    window.BrandTablesApp.init();
    window.ConverterApp.init();
    window.DilutionApp.init();
    window.AirbrushApp.init();
    window.NotesApp.init();
    window.ReaderApp.init();
  }

  document.addEventListener('DOMContentLoaded', init);

  return { switchTab, openDilutionFor, toast };
})();
