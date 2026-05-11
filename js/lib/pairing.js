const ROUND_COUNT = 10;

export function shuffle(arr, rng = Math.random) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function splitByType(snacks) {
  const teto = [];
  const egen = [];
  for (const s of snacks) {
    if (s.type === 'teto') teto.push(s);
    else if (s.type === 'egen') egen.push(s);
  }
  return { teto, egen };
}

export function buildRounds(snacks, rng = Math.random) {
  const { teto, egen } = splitByType(snacks);
  if (teto.length < ROUND_COUNT || egen.length < ROUND_COUNT) {
    throw new Error(
      `buildRounds requires at least ${ROUND_COUNT} teto and ${ROUND_COUNT} egen snacks ` +
        `(got teto=${teto.length}, egen=${egen.length})`,
    );
  }

  const tetoShuffled = shuffle(teto, rng).slice(0, ROUND_COUNT);
  const egenShuffled = shuffle(egen, rng).slice(0, ROUND_COUNT);

  const rounds = [];
  for (let i = 0; i < ROUND_COUNT; i += 1) {
    const tetoSnack = tetoShuffled[i];
    const egenSnack = egenShuffled[i];
    const tetoOnLeft = rng() < 0.5;
    rounds.push({
      index: i,
      left: tetoOnLeft ? tetoSnack : egenSnack,
      right: tetoOnLeft ? egenSnack : tetoSnack,
    });
  }
  return rounds;
}

export { ROUND_COUNT };
