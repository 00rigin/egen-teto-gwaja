const SNACKS_URL = new URL('../../data/snacks.json', import.meta.url);

let cachedPromise = null;

export function loadSnacks() {
  if (!cachedPromise) {
    cachedPromise = fetch(SNACKS_URL)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load snacks.json: HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        const snacks = Array.isArray(data?.snacks) ? data.snacks : null;
        if (!snacks) {
          throw new Error('snacks.json is missing the "snacks" array');
        }
        return snacks;
      })
      .catch((err) => {
        cachedPromise = null;
        throw err;
      });
  }
  return cachedPromise;
}

export function _resetSnacksCacheForTest() {
  cachedPromise = null;
}
