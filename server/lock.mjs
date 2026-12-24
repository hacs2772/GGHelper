/* 친구 비밀번호: .env 의 APP_PASSWORD. 비어 있으면 잠그지 않아요
   POST /api/login { pw }  맞으면 쿠키를 줘서 그 폰은 다시 안 물어봐요. 쿠키 없이 /api/ 를 부르면 401 (앱이 비밀번호 화면을 띄워요)
   비밀번호를 바꾸면 전에 준 쿠키는 모두 안 돼요. 틀린 것은 한 곳에서 15분에 10번, 모두 합쳐 한 시간에 500번까지만 받아요 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
const AGE = 400 * 86400, WAIT = 15 * 6e4, HOUR = 36e5;
export async function lock({ pw, rd, wr, now = () => Date.now() }) {
  pw = String(pw || '').trim().toLowerCase(); if (!pw) return null;
  let S = await rd('lock'); if (!S || !S.k) { S = { k: randomBytes(32).toString('hex') }; await wr('lock', S); }
  const sign = t => createHmac('sha256', S.k).update(t).digest(), same = (a, b) => timingSafeEqual(sign(a), sign(b)), key = sign('gg:' + pw).toString('hex');
  // 인터넷 주소가 긴 것(IPv6)은 한 집이 수없이 많이 가져서 앞부분만 봐요
  const place = ip => /:/.test(ip) && !/\./.test(ip) ? ip.split(':').slice(0, 4).join(':') : ip, bad = new Map(); let all = { t: 0, n: 0 };
  return {
    ok: req => { const m = /(?:^|;\s*)gg=([0-9a-f]{64})(?:;|$)/.exec(req.headers.cookie || ''); return !!m && same(m[1], key); },
    cookie: https => `gg=${key}; Path=/; Max-Age=${AGE}; HttpOnly; SameSite=Lax${https ? '; Secure' : ''}`,
    // '' 맞음 · no 틀림 · many 너무 많이 틀림
    login(b, ip) {
      const t = now(), k = place(String(ip)); let x = bad.get(k); if (!x || t - x.t > WAIT) x = { t, n: 0 }; if (t - all.t > HOUR) all = { t, n: 0 }; if (x.n >= 10 || all.n >= 500) return 'many';
      if (typeof b.pw === 'string' && b.pw.length < 100 && same(b.pw.trim().toLowerCase(), pw)) { bad.delete(k); return ''; } x.n++; all.n++; if (bad.size > 5000) bad.clear(); bad.set(k, x); return 'no';
    },
  };
}
