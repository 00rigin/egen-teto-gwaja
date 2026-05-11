import { ROUND_COUNT } from './pairing.js';

const PCT_PER_CHOICE = 100 / ROUND_COUNT;

export function calcPercents(tetoCount, egenCount) {
  const teto = Math.round(tetoCount * PCT_PER_CHOICE);
  const egen = 100 - teto;
  return { teto, egen };
}

export function parsePercents(rawTeto, rawEgen) {
  const teto = toInt(rawTeto);
  const egen = toInt(rawEgen);
  if (teto === null || egen === null) return null;
  if (teto < 0 || teto > 100 || egen < 0 || egen > 100) return null;
  if (teto + egen !== 100) return null;
  return { teto, egen };
}

export function getDominanceComment({ teto, egen }, name) {
  const who = name ? `${name}님` : '당신';
  if (teto > egen) {
    return `${who}은 테토 ${teto}% 에겐 ${egen}%! 든든한 테토 성향이네요.`;
  }
  if (egen > teto) {
    return `${who}은 에겐 ${egen}% 테토 ${teto}%! 다정한 에겐 성향이네요.`;
  }
  return `${who}은 테토 ${teto}% 에겐 ${egen}%! 균형 잡힌 중립 성향이네요.`;
}

function toInt(value) {
  if (value === undefined || value === null || value === '') return null;
  const str = String(value).trim();
  if (!/^-?\d+$/.test(str)) return null;
  return Number(str);
}
