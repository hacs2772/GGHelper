// AI에게 보내는 숫자. 이름 · 길드 · 월드는 안 보내요
const r2 = v => v == null ? null : Math.round(v * 100) / 100;
export const FACTS = {
  poker: p => ({ 적은_판: p.n, 들어간_비율: r2(p.pin), 보통보다_약한_패로_들어간_비율: r2(p.plow), 들어가서_레이즈한_비율: r2(p.pup), 레이즈_중_약한_패_비율: r2(p.pbl), 좋은_패인데_콜만_한_비율: r2(p.pq), 들어가면_끝까지_간_비율: r2(p.pend) }),
  lol: p => ({ 최근_2년_판수: p.n, 시간: Math.round(p.hr), 게임한_날: p.days, 등급: p.tier, 승률: r2(p.wr), 게임_종류: p.q.slice(0, 5).map(q => [q.nm, q.n]), 자리: p.pos.map(x => [x.nm, x.n]), 챔피언: p.ch.slice(0, 6).map(c => [c.nm, c.n, '승률 ' + r2(c.w / c.n)]), 해본_챔피언_수: p.kinds, 챔피언_셋_비율: r2(p.top3), 밤_10시_이후_비율: r2(p.night), 주말_비율: r2(p.we), 지고_바로_또: r2(p.goL), 이기고_바로_또: r2(p.goW), 팀_킬_참여: r2(p.kp), 하루_제일_오래_시간: r2(p.most.sec / 3600) }),
  maple: p => ({ 직업: p.cls, 레벨: p.lv, 최근_90일_중_사냥한_날: p.on, 제일_길게_연달아: p.best, 주말_비율: r2(p.we), 게임_안_성향: p.tr, 장비_수: p.weak.length, 레전드리_수: p.leg, 별_합: p.stars, 제일_약한_장비: p.weak.slice(0, 3).map(g => [g.s, g.st + '성', g.p]), 유니온: p.union, 무릉도장: p.dojo, 인기도: p.pop, 만든_지_며칠: p.made ? Math.round((Date.now() - p.made) / 864e5) : null }),
};
