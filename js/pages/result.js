import { calcPercents, parsePercents, getDominanceComment } from '../lib/score.js';
import { captureElementToPng, buildResultFileName } from '../lib/capture.js';
import {
  buildResultShareUrl,
  buildShareText,
  shareResult,
  copyToClipboard,
} from '../lib/share.js';
import { showToast } from '../lib/toast.js';

const TIP_BANK = '카카오뱅크';
const TIP_ACCOUNT = '3333-07-1794485';
const TIP_HOLDER = '윤현준';

const STORAGE_KEY_NAME = 'egen-teto:user-name';
const STORAGE_KEY_TETO_COUNT = 'egen-teto:teto-count';
const STORAGE_KEY_EGEN_COUNT = 'egen-teto:egen-count';
const NAME_MAX_LENGTH = 10;

export function renderResult({ root, params, navigate }) {
  const resolved = resolveScoreAndName(params);
  if (!resolved) {
    navigate('#/intro');
    return;
  }
  const { name, teto, egen } = resolved;

  const tetoClass = buildSegmentClass('teto', teto);
  const egenClass = buildSegmentClass('egen', egen);

  const section = document.createElement('section');
  section.className = 'page page-result';
  section.innerHTML = `
    <div class="page-result__capture" data-role="capture">
      <header class="page-result__header">
        <h2 class="page-result__title">${escapeHtml(name)}님의 결과</h2>
      </header>
      <div class="page-result__chart" role="img" aria-label="테토 ${teto}퍼센트, 에겐 ${egen}퍼센트">
        <div class="score-bar">
          <div
            class="${tetoClass}"
            style="width: ${teto}%;"
          >
            <span class="score-bar__label">테토 ${teto}%</span>
          </div>
          <div
            class="${egenClass}"
            style="width: ${egen}%;"
          >
            <span class="score-bar__label">에겐 ${egen}%</span>
          </div>
        </div>
      </div>
      <p class="page-result__comment">${escapeHtml(getDominanceComment({ teto, egen }, name))}</p>
    </div>
    <p class="page-result__status" data-role="status" aria-live="polite"></p>
    <div class="page-result__actions">
      <button type="button" class="btn btn--primary btn--block" data-action="save-image">이미지로 저장</button>
      <button type="button" class="btn btn--block" data-action="share-link">결과 링크 공유</button>
      <button type="button" class="btn btn--block" data-action="restart">다시 하기</button>
    </div>
    <aside class="page-result__tip" aria-label="개발자 후원 안내">
      <p class="page-result__tip-title">개발자에게 커피 사주기</p>
      <p class="page-result__tip-account">
        <span class="page-result__tip-bank">${escapeHtml(TIP_BANK)}</span>
        <span class="page-result__tip-number" data-role="tip-number">${escapeHtml(TIP_ACCOUNT)}</span>
        <span class="page-result__tip-holder">${escapeHtml(TIP_HOLDER)}</span>
      </p>
      <button type="button" class="btn page-result__tip-copy" data-action="copy-account">계좌번호 복사</button>
    </aside>
  `;

  const captureEl = section.querySelector('[data-role="capture"]');
  const statusEl = section.querySelector('[data-role="status"]');
  const saveBtn = section.querySelector('[data-action="save-image"]');
  const shareBtn = section.querySelector('[data-action="share-link"]');
  const restartBtn = section.querySelector('[data-action="restart"]');
  const copyAccountBtn = section.querySelector('[data-action="copy-account"]');

  saveBtn.addEventListener('click', () => {
    handleSaveImage({ captureEl, saveBtn, statusEl, name });
  });

  shareBtn.addEventListener('click', () => {
    handleShareLink({ shareBtn, statusEl, name, teto, egen });
  });

  restartBtn.addEventListener('click', () => {
    navigate('#/intro');
  });

  copyAccountBtn.addEventListener('click', () => {
    handleCopyAccount({ copyAccountBtn });
  });

  root.appendChild(section);
}

async function handleCopyAccount({ copyAccountBtn }) {
  if (copyAccountBtn.disabled) return;
  copyAccountBtn.disabled = true;
  try {
    const ok = await copyToClipboard(TIP_ACCOUNT);
    showToast(
      ok
        ? `계좌번호를 복사했어요. (${TIP_BANK} ${TIP_HOLDER})`
        : '계좌번호 복사에 실패했어요.',
    );
  } finally {
    copyAccountBtn.disabled = false;
  }
}

async function handleShareLink({ shareBtn, statusEl, name, teto, egen }) {
  if (shareBtn.disabled) return;
  const originalLabel = shareBtn.textContent;
  shareBtn.disabled = true;
  shareBtn.setAttribute('aria-busy', 'true');
  shareBtn.textContent = '공유 준비 중...';
  statusEl.textContent = '';

  try {
    const url = buildResultShareUrl({ name, teto, egen });
    const text = buildShareText({ name, teto, egen });
    const result = await shareResult({ url, text });
    if (result.method === 'native' || result.method === 'cancelled') {
      // 네이티브 공유 시트가 처리했거나 사용자가 취소한 경우 별도 안내 없음
      return;
    }
    if (result.method === 'clipboard') {
      showToast('결과 링크를 복사했어요. 붙여넣어 친구에게 공유해 주세요.');
      return;
    }
    statusEl.textContent = '공유에 실패했어요. 잠시 후 다시 시도해 주세요.';
  } catch (err) {
    console.error('result share failed', err);
    statusEl.textContent = '공유에 실패했어요. 잠시 후 다시 시도해 주세요.';
  } finally {
    shareBtn.disabled = false;
    shareBtn.removeAttribute('aria-busy');
    shareBtn.textContent = originalLabel;
  }
}

async function handleSaveImage({ captureEl, saveBtn, statusEl, name }) {
  if (saveBtn.disabled) return;
  const originalLabel = saveBtn.textContent;
  saveBtn.disabled = true;
  saveBtn.setAttribute('aria-busy', 'true');
  saveBtn.textContent = '저장 중...';
  statusEl.textContent = '';

  try {
    await captureElementToPng(captureEl, buildResultFileName(name));
    statusEl.textContent = '이미지를 저장했어요.';
  } catch (err) {
    console.error('result image save failed', err);
    statusEl.textContent = '이미지 저장에 실패했어요. 잠시 후 다시 시도해 주세요.';
  } finally {
    saveBtn.disabled = false;
    saveBtn.removeAttribute('aria-busy');
    saveBtn.textContent = originalLabel;
  }
}

function resolveScoreAndName(params) {
  const fromParams = parsePercents(params?.teto, params?.egen);
  if (fromParams) {
    return {
      name: sanitizeName(params.name) || readSavedName() || '익명',
      teto: fromParams.teto,
      egen: fromParams.egen,
    };
  }

  const tetoCount = readCount(STORAGE_KEY_TETO_COUNT);
  const egenCount = readCount(STORAGE_KEY_EGEN_COUNT);
  if (tetoCount === null || egenCount === null) return null;
  const { teto, egen } = calcPercents(tetoCount, egenCount);
  return {
    name: readSavedName() || '익명',
    teto,
    egen,
  };
}

function readCount(key) {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (raw === null || raw === '') return null;
    if (!/^\d+$/.test(raw)) return null;
    const n = Number(raw);
    if (n < 0 || n > 10) return null;
    return n;
  } catch (_err) {
    return null;
  }
}

function readSavedName() {
  try {
    return sanitizeName(window.sessionStorage.getItem(STORAGE_KEY_NAME));
  } catch (_err) {
    return '';
  }
}

function sanitizeName(value) {
  if (!value) return '';
  const trimmed = String(value).trim();
  if (!trimmed) return '';
  return trimmed.slice(0, NAME_MAX_LENGTH);
}

// 좁은 구간(<=20%)은 라벨이 잘려 보이므로 숨기고, 0%는 영역 자체를 숨긴다.
// 막대 좌측의 dominance 코멘트가 동일 정보를 전달한다.
const NARROW_THRESHOLD_PCT = 20;

function buildSegmentClass(side, pct) {
  const classes = ['score-bar__segment', `score-bar__segment--${side}`];
  if (pct === 0) classes.push('score-bar__segment--empty');
  else if (pct <= NARROW_THRESHOLD_PCT) classes.push('score-bar__segment--narrow');
  return classes.join(' ');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
