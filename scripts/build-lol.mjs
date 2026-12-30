// 롤 도감 자료 만들기 (calc/lol-data.js): 라이엇이 공개한 Data Dragon 에서 새 패치 4개를 받아 줄이고, 바뀐 것을 찾아요. 열쇠는 필요 없어요
//   node scripts/build-lol.mjs            (프록시가 있으면 NODE_USE_ENV_PROXY=1 을 앞에)
// 서버를 켜 두면 이 파일을 다시 안 만들어도 새 패치가 저절로 나와요 (server/lolbook.mjs)
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const B = createRequire(import.meta.url)('../calc/lolbook.js');
const get = async p => { for (let i = 0; ; i++) { const r = await fetch('https://ddragon.leagueoflegends.com/' + p).catch(() => null); if (r && r.ok) { console.log('받음', p); return r.json(); } if (i > 3) throw Error('못 받았어요 ' + p); await new Promise(z => setTimeout(z, 1500)); } };
const b = await B.make(get);
writeFileSync(new URL('../calc/lol-data.js', import.meta.url), `/* 롤 도감 자료 (패치 ${b.v}). scripts/build-lol.mjs 가 만든 파일이라 손으로 고치지 않아요. 자료: Riot Games Data Dragon */\nself.LOLDATA=${JSON.stringify(b)};\n`);
console.log(b.v, '챔피언', b.C.length, '아이템', b.I.length, '주문', b.S.length, b.N.map(n => `${n.v}: 챔피언 ${n.c.length} 아이템 ${n.i.length}`).join(' · '));
