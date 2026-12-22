// 게임 회사가 정한 속도 안에서만 부르기. rules = [[몇 번, 몇 초], ...]. 급한 것(prio가 작은 것)부터 보내요
export function gate(rules) {
  let hits = [], q = [], timer = null, hold = 0;
  const room = now => {
    let w = hold - now; hits = hits.filter(t => now - t < Math.max(...rules.map(r => r[1])) * 1000 + 200);
    for (const [n, s] of rules) { const span = s * 1000 + 200, L = hits.filter(t => now - t < span); if (L.length >= n) w = Math.max(w, L[L.length - n] + span - now); }
    return w;
  };
  const pump = () => {
    clearTimeout(timer); timer = null;
    while (q.length) { const now = Date.now(), w = room(now); if (w > 0) { timer = setTimeout(pump, w + 5); return; } hits.push(now); q.shift().go(); }
  };
  return {
    turn: (prio = 1) => new Promise(go => { const i = q.findIndex(x => x.prio > prio); q.splice(i < 0 ? q.length : i, 0, { prio, go }); if (!timer) pump(); }),
    rest: ms => { hold = Math.max(hold, Date.now() + ms); },
    set: r => { if (r.length && r.every(x => x[0] > 0 && x[1] > 0)) rules = r; },
  };
}

// 왜 못 읽었는지. none 없는 이름 · key 열쇠가 틀렸거나 끝남 · busy 점검 중이거나 오늘 몫을 다 씀
export class Stop extends Error { constructor(why, msg) { super(msg || why); this.why = why; } }

export const sleep = ms => new Promise(r => setTimeout(r, ms));

// 끊기거나 서버 쪽 잘못이면 세 번까지 다시. 그 밖의 답은 부른 쪽에서 봐요
export async function ask(url, headers, before) {
  for (let i = 0; ; i++) {
    await before();
    let r = null; try { r = await fetch(url, { headers, signal: AbortSignal.timeout(15000) }); } catch (e) { if (i >= 2) throw new Stop('busy', String(e.cause && e.cause.code || e.name)); }
    if (r && r.status < 500) return r;
    if (r) { await r.body?.cancel(); if (i >= 2) throw new Stop('busy', 'http ' + r.status); }
    await sleep(800 * (i + 1));
  }
}

export async function pool(list, n, f) { const it = list[Symbol.iterator](); await Promise.all(Array.from({ length: n }, async () => { for (const x of it) await f(x); })); }
