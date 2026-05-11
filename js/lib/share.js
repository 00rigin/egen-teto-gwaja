const RESULT_HASH_PATH = '#/result';
const SHARE_TITLE = '에겐테토 - 과자편';

export function buildResultShareUrl({ name, teto, egen, base } = {}) {
  const baseUrl = base !== undefined ? base : getDefaultBase();
  const parts = [];
  const safeName = typeof name === 'string' ? name.trim() : '';
  if (safeName) parts.push(encodeParam('name', safeName));
  parts.push(encodeParam('teto', String(teto)));
  parts.push(encodeParam('egen', String(egen)));
  return `${baseUrl}${RESULT_HASH_PATH}?${parts.join('&')}`;
}

export function buildShareText({ name, teto, egen } = {}) {
  const safeName = typeof name === 'string' ? name.trim() : '';
  const who = safeName ? `${safeName}님` : '나';
  return `${who}의 에겐테토(과자편) 결과: 테토 ${teto}% / 에겐 ${egen}%`;
}

export function canUseWebShare() {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function'
  );
}

export async function shareResult({ url, text, title = SHARE_TITLE } = {}) {
  if (!url) {
    return { method: 'failed', reason: 'no-url' };
  }

  if (canUseWebShare()) {
    try {
      // text는 일부 수신 앱(메시지/메모 등)이 url과 한 문자열로 합쳐 전달하여
      // 링크가 깨지는 사례가 있어 의도적으로 제외한다.
      await navigator.share({ title, url });
      return { method: 'native' };
    } catch (err) {
      if (isAbortError(err)) {
        return { method: 'cancelled' };
      }
      // 사용자 취소가 아닌 실제 오류면 클립보드로 폴백 시도
    }
  }

  const copied = await copyToClipboard(url);
  if (copied) {
    return { method: 'clipboard' };
  }
  return { method: 'failed', reason: 'copy-failed' };
}

export async function copyToClipboard(text) {
  if (text === undefined || text === null) return false;
  const value = String(text);

  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function' &&
    isClipboardContextAllowed()
  ) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch (_err) {
      // 폴백 시도
    }
  }

  return copyViaTextarea(value);
}

function copyViaTextarea(value) {
  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.setAttribute('aria-hidden', 'true');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.width = '1px';
  textarea.style.height = '1px';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);

  let ok = false;
  try {
    const prevActive = document.activeElement;
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(0, value.length);
    ok = document.execCommand('copy');
    if (prevActive && typeof prevActive.focus === 'function') {
      prevActive.focus({ preventScroll: true });
    }
  } catch (_err) {
    ok = false;
  } finally {
    document.body.removeChild(textarea);
  }
  return ok;
}

function encodeParam(key, value) {
  return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
}

function getDefaultBase() {
  if (typeof window === 'undefined' || !window.location) return '';
  const { origin, pathname } = window.location;
  return `${origin || ''}${pathname || ''}`;
}

function isAbortError(err) {
  if (!err) return false;
  if (err.name === 'AbortError') return true;
  // Safari 일부 버전에서 code 20을 사용
  return typeof err.code === 'number' && err.code === 20;
}

function isClipboardContextAllowed() {
  if (typeof window === 'undefined') return true;
  if (window.isSecureContext === false) return false;
  return true;
}
