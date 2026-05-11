const HTML2CANVAS_URL =
  'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';

let html2canvasLoadPromise = null;

function loadHtml2Canvas() {
  if (typeof window !== 'undefined' && window.html2canvas) {
    return Promise.resolve(window.html2canvas);
  }
  if (html2canvasLoadPromise) return html2canvasLoadPromise;

  html2canvasLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = HTML2CANVAS_URL;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.referrerPolicy = 'no-referrer';
    script.onload = () => {
      if (window.html2canvas) {
        resolve(window.html2canvas);
      } else {
        html2canvasLoadPromise = null;
        reject(new Error('html2canvas 전역을 찾을 수 없습니다.'));
      }
    };
    script.onerror = () => {
      html2canvasLoadPromise = null;
      reject(new Error('html2canvas 스크립트 로드에 실패했습니다.'));
    };
    document.head.appendChild(script);
  });

  return html2canvasLoadPromise;
}

function waitForImages(root) {
  const imgs = Array.from(root.querySelectorAll('img'));
  return Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });
    }),
  );
}

function waitForFonts() {
  if (
    typeof document === 'undefined' ||
    !document.fonts ||
    !document.fonts.ready
  ) {
    return Promise.resolve();
  }
  return document.fonts.ready.catch(() => undefined);
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('canvas.toBlob 결과가 비어 있습니다.'));
      }, 'image/png');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      resolve(dataUrlToBlob(dataUrl));
    } catch (err) {
      reject(err);
    }
  });
}

function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = /data:([^;]+)/.exec(header);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function isIosSafari() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (ua.includes('Macintosh') && 'ontouchend' in document);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  return isIos && isSafari;
}

function triggerDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);

  if (isIosSafari()) {
    const opened = window.open(url, '_blank');
    if (!opened) {
      window.location.href = url;
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return;
  }

  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export async function captureElementToPng(element, fileName) {
  if (!element) throw new Error('캡처할 영역을 찾을 수 없습니다.');

  const html2canvas = await loadHtml2Canvas();
  await Promise.all([waitForImages(element), waitForFonts()]);

  const bodyBg = getComputedStyle(document.body).backgroundColor;
  const backgroundColor =
    bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' ? bodyBg : '#ffffff';

  const scale = Math.min(2, Math.max(1, window.devicePixelRatio || 1));

  const canvas = await html2canvas(element, {
    backgroundColor,
    useCORS: true,
    allowTaint: false,
    scale,
    logging: false,
    imageTimeout: 8_000,
    removeContainer: true,
  });

  const blob = await canvasToBlob(canvas);
  triggerDownload(blob, fileName);
}

export function buildResultFileName(name) {
  const safe = sanitizeForFileName(name) || 'result';
  return safe + '_egen_teto_result.png';
}

const RESERVED_FILENAME_CHARS = new Set([
  '\\', '/', ':', '*', '?', '"', '<', '>', '|',
]);

export function sanitizeForFileName(name) {
  if (name === undefined || name === null) return '';
  let out = '';
  const str = String(name);
  for (let i = 0; i < str.length; i += 1) {
    const ch = str.charAt(i);
    const code = str.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) continue;
    if (RESERVED_FILENAME_CHARS.has(ch)) continue;
    out += ch;
  }
  return out.trim();
}

export function _resetHtml2CanvasLoaderForTest() {
  html2canvasLoadPromise = null;
}
