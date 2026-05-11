const TOAST_ID = 'app-toast';
const DEFAULT_DURATION_MS = 2500;
const VISIBLE_CLASS = 'toast--visible';

let hideTimerId = null;

export function showToast(message, { duration = DEFAULT_DURATION_MS } = {}) {
  if (typeof document === 'undefined') return;
  const text = String(message ?? '');
  if (!text) return;

  const toastEl = ensureToastElement();
  toastEl.textContent = text;
  // reflow를 강제해 연속 호출 시 transition을 다시 트리거
  // eslint-disable-next-line no-unused-expressions
  toastEl.offsetHeight;
  toastEl.classList.add(VISIBLE_CLASS);

  if (hideTimerId !== null) {
    clearTimeout(hideTimerId);
  }
  hideTimerId = setTimeout(() => {
    toastEl.classList.remove(VISIBLE_CLASS);
    hideTimerId = null;
  }, duration);
}

export function _resetToastForTest() {
  if (typeof document === 'undefined') return;
  if (hideTimerId !== null) {
    clearTimeout(hideTimerId);
    hideTimerId = null;
  }
  const existing = document.getElementById(TOAST_ID);
  if (existing && existing.parentNode) {
    existing.parentNode.removeChild(existing);
  }
}

function ensureToastElement() {
  let toastEl = document.getElementById(TOAST_ID);
  if (toastEl) return toastEl;
  toastEl = document.createElement('div');
  toastEl.id = TOAST_ID;
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  return toastEl;
}
