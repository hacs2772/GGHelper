/* 주식 시안이 쓰는 지어낸 숫자 만들기 */
const SIM = (() => {
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const nor = (r, m, s) => m + s * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  return { rng, nor };
})();
