/**
 * ModelColor Pro — Password Gate (SHA-256)
 * Stores ONLY the SHA-256 hash in the public repository (never plaintext).
 * Works both on HTTPS (GitHub Pages) and local file:// opening via pure-JS SHA-256 fallback.
 */

window.AuthApp = (function () {
  // SHA-256 hash of the configured access password (plaintext is never stored)
  // To change password: compute SHA-256 hex of your new password and replace PASSWORD_HASH below.
  const PASSWORD_HASH = '40077b285d1a8813fd8aff1d3ed88fbfb4ea7f98ffd0cd210ac4a1ef83d60576';
  const AUTH_KEY = 'modelcolor_auth_hash_v1';

  const lockScreen = document.getElementById('lock-screen');
  const appShell = document.getElementById('app-shell');
  const lockForm = document.getElementById('lock-form');
  const pwInput = document.getElementById('lock-password');
  const rememberChk = document.getElementById('lock-remember');
  const lockError = document.getElementById('lock-error');
  const togglePwBtn = document.getElementById('toggle-pw-visibility');
  const btnLockApp = document.getElementById('btn-lock-app');

  // Pure-JS SHA-256 fallback for file:// contexts where crypto.subtle may be unavailable
  function sha256Fallback(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};

    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ ((~e) & hash[6]))
          + k[i]
          + (w[i] = (i < 16) ? w[i] : (
            w[i - 16]
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + w[i - 7]
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }

    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += ((b < 16) ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  async function sha256(message) {
    if (window.crypto && window.crypto.subtle) {
      const msgBuffer = new TextEncoder().encode(message);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Encode UTF-8 bytes as latin1 string for pure-JS fallback
    const utf8 = unescape(encodeURIComponent(message));
    return sha256Fallback(utf8);
  }

  function unlock() {
    lockScreen.hidden = true;
    appShell.hidden = false;
    lockError.hidden = true;
    pwInput.value = '';
  }

  function lock() {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
    appShell.hidden = true;
    lockScreen.hidden = false;
    pwInput.value = '';
    pwInput.focus();
  }

  function init() {
    const saved = localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);
    if (saved === PASSWORD_HASH) {
      unlock();
    }

    togglePwBtn.addEventListener('click', () => {
      pwInput.type = pwInput.type === 'password' ? 'text' : 'password';
    });

    btnLockApp.addEventListener('click', lock);

    lockForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const entered = pwInput.value;
      const hash = await sha256(entered);
      if (hash === PASSWORD_HASH) {
        if (rememberChk.checked) {
          localStorage.setItem(AUTH_KEY, hash);
        } else {
          sessionStorage.setItem(AUTH_KEY, hash);
        }
        unlock();
      } else {
        lockError.hidden = false;
        pwInput.select();
      }
    });
  }

  return { init, lock, sha256 };
})();
