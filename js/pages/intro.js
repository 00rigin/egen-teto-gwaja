const STORAGE_KEY_NAME = 'egen-teto:user-name';
const NAME_MIN_LENGTH = 1;
const NAME_MAX_LENGTH = 10;

export function renderIntro({ root, navigate }) {
  const section = document.createElement('section');
  section.className = 'page page-intro';
  section.innerHTML = `
    <header class="page-intro__header">
      <h1 class="page-intro__title">에겐테토 - 과자편</h1>
      <p class="page-intro__desc">
        좋아하는 과자를 골라 나의 에겐 / 테토 성향을 알아보세요.
      </p>
    </header>
    <form class="page-intro__form" novalidate>
      <div class="form-field">
        <label class="form-field__label" for="intro-name">이름</label>
        <input
          id="intro-name"
          name="name"
          type="text"
          class="form-field__input"
          minlength="${NAME_MIN_LENGTH}"
          maxlength="${NAME_MAX_LENGTH}"
          required
          autocomplete="off"
          spellcheck="false"
          placeholder="이름을 입력하세요"
          aria-describedby="intro-name-help intro-name-error"
          aria-invalid="false"
        />
        <p id="intro-name-help" class="form-field__help">
          ${NAME_MIN_LENGTH}~${NAME_MAX_LENGTH}자 이내로 입력해주세요.
        </p>
        <p
          id="intro-name-error"
          class="form-field__error"
          aria-live="polite"
        ></p>
      </div>
      <button type="submit" class="btn btn--primary btn--block">
        테스트 시작
      </button>
    </form>
  `;

  const form = section.querySelector('form');
  const input = section.querySelector('#intro-name');
  const errorEl = section.querySelector('#intro-name-error');

  const savedName = readSavedName();
  if (savedName) {
    input.value = savedName;
  }

  const clearError = () => {
    if (!errorEl.textContent) return;
    errorEl.textContent = '';
    input.setAttribute('aria-invalid', 'false');
  };

  const showError = (message) => {
    errorEl.textContent = message;
    input.setAttribute('aria-invalid', 'true');
  };

  input.addEventListener('input', clearError);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = input.value.trim();
    const error = validateName(name);
    if (error) {
      showError(error);
      input.focus();
      return;
    }
    try {
      window.sessionStorage.setItem(STORAGE_KEY_NAME, name);
    } catch (_err) {
      // sessionStorage 사용 불가(시크릿 모드 등)여도 진행은 허용
    }
    navigate('#/test');
  });

  root.appendChild(section);
  input.focus();
}

function validateName(name) {
  if (!name) return '이름을 입력해주세요.';
  if (name.length > NAME_MAX_LENGTH) {
    return `이름은 ${NAME_MAX_LENGTH}자 이내로 입력해주세요.`;
  }
  return null;
}

function readSavedName() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY_NAME) || '';
  } catch (_err) {
    return '';
  }
}
