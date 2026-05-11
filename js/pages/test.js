import { loadSnacks } from '../data/snacks.js';
import { buildRounds, ROUND_COUNT } from '../lib/pairing.js';
import { calcPercents } from '../lib/score.js';

const STORAGE_KEY_NAME = 'egen-teto:user-name';
const STORAGE_KEY_TETO_COUNT = 'egen-teto:teto-count';
const STORAGE_KEY_EGEN_COUNT = 'egen-teto:egen-count';

export function renderTest({ root, navigate }) {
  const name = readSavedName();
  if (!name) {
    navigate('#/intro');
    return;
  }

  const section = document.createElement('section');
  section.className = 'page page-test';
  section.innerHTML = `
    <header class="page-test__header">
      <p class="page-test__progress" aria-live="polite">
        <span class="page-test__progress-current" data-role="progress-current">1</span><span class="page-test__progress-sep"> / </span><span class="page-test__progress-total">${ROUND_COUNT}</span>
      </p>
      <h2 class="page-test__title">더 끌리는 과자를 골라주세요</h2>
    </header>
    <p class="page-test__status" data-role="status" aria-live="polite"></p>
    <div class="page-test__cards" data-role="cards"></div>
  `;

  const statusEl = section.querySelector('[data-role="status"]');
  const cardsEl = section.querySelector('[data-role="cards"]');
  const progressEl = section.querySelector('[data-role="progress-current"]');

  let rounds = [];
  let currentIdx = 0;
  let tetoCount = 0;
  let egenCount = 0;
  let isLocked = false;

  statusEl.textContent = '과자를 불러오는 중...';

  loadSnacks()
    .then((snacks) => {
      rounds = buildRounds(snacks);
      statusEl.textContent = '';
      renderRound();
    })
    .catch((err) => {
      console.error(err);
      statusEl.textContent = '과자 데이터를 불러오지 못했습니다. 새로고침 해주세요.';
    });

  function renderRound() {
    const round = rounds[currentIdx];
    progressEl.textContent = String(currentIdx + 1);
    cardsEl.innerHTML = '';
    [round.left, round.right].forEach((snack) => {
      cardsEl.appendChild(createCard(snack));
    });
    isLocked = false;
  }

  function createCard(snack) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'snack-card';
    card.dataset.snackId = snack.id;
    card.dataset.snackType = snack.type;
    card.setAttribute('aria-label', `${snack.name} 선택`);
    card.innerHTML = `
      <span class="snack-card__image-wrap" data-role="image-wrap">
        <img
          class="snack-card__image"
          src="${escapeAttr(snack.image)}"
          alt="${escapeAttr(snack.name)}"
          loading="lazy"
          decoding="async"
        />
      </span>
      <span class="snack-card__name">${escapeHtml(snack.name)}</span>
    `;
    const img = card.querySelector('.snack-card__image');
    const wrap = card.querySelector('[data-role="image-wrap"]');
    img.addEventListener(
      'error',
      () => {
        wrap.classList.add('snack-card__image-wrap--fallback');
        wrap.textContent = snack.name;
      },
      { once: true },
    );
    card.addEventListener('click', () => handleChoice(snack.type));
    return card;
  }

  function handleChoice(type) {
    if (isLocked) return;
    isLocked = true;

    if (type === 'teto') tetoCount += 1;
    else if (type === 'egen') egenCount += 1;

    currentIdx += 1;
    if (currentIdx >= rounds.length) {
      finish();
      return;
    }
    renderRound();
  }

  function finish() {
    persistCounts(tetoCount, egenCount);
    const { teto, egen } = calcPercents(tetoCount, egenCount);
    // router는 decodeURIComponent로만 파싱하므로 share.js와 동일하게 encodeURIComponent 사용
    // (URLSearchParams는 공백을 '+'로 인코딩 → router가 복원 못함)
    const parts = [
      `name=${encodeURIComponent(name)}`,
      `teto=${teto}`,
      `egen=${egen}`,
    ];
    navigate(`#/result?${parts.join('&')}`);
  }

  root.appendChild(section);
}

function readSavedName() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY_NAME) || '';
  } catch (_err) {
    return '';
  }
}

function persistCounts(tetoCount, egenCount) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY_TETO_COUNT, String(tetoCount));
    window.sessionStorage.setItem(STORAGE_KEY_EGEN_COUNT, String(egenCount));
  } catch (_err) {
    // sessionStorage 사용 불가(시크릿 모드 등)여도 진행은 허용
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str);
}
