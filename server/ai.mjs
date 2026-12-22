// 성향 말로 풀기: 센 숫자만 보내고(이름은 안 보내요) 제목과 문장을 받아요. 근거 숫자는 화면이 따로 보여 줘서, 문장에 숫자가 있으면 버려요
import Anthropic from '@anthropic-ai/sdk';
import { betaJSONSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/beta/json-schema';

const RULE = `너는 친구끼리 돌려 보는 게임 영수증에 "이 사람은 어떤 사람인지" 한마디를 적는 사람이야. 게임 기록에서 센 숫자를 받고, 제목 하나와 항목마다 한 문장을 써.
- 제목은 공백 포함 16자 안쪽의 별명. 이 사람한테만 맞는 말로 (예: 지고는 못 자는 미드, 빠지는 날이 없는 히어로)
- 문장은 항목마다 하나, 40자 안쪽. "~해요"로 끝내. 근거 숫자는 화면이 바로 옆에 따로 보여 주니까 숫자와 퍼센트는 쓰지 마
- 받은 숫자로 알 수 있는 것만 말해. 이 사람의 진짜 생활, 하는 일, 병, 돈은 짐작하지 마
- 친구가 놀리듯 가볍게. 상처 줄 말, 점쟁이 같은 말, 이모지, 줄표는 쓰지 마`;
const BAD = /[0-9０-９%％—–✨✦]|\p{Extended_Pictographic}/u;

export function ai({ key, model, base }) {
  const client = new Anthropic({ apiKey: key, ...(base ? { baseURL: base } : {}), timeout: 60000 });
  // 모델 이름을 .env 에 안 적으면 쓸 수 있는 것 중 가장 새 Opus
  let pick = model; const which = async () => pick = pick || (await client.models.list({ limit: 100 })).data.filter(m => m.id.startsWith('claude-opus-')).sort((a, b) => b.created_at.localeCompare(a.created_at))[0]?.id;
  return async function (game, facts, lines) {
    const str = { type: 'string' }, ids = lines.map(l => l.id), props = Object.fromEntries(ids.map(i => [i, str]));
    const r = await client.beta.messages.parse({
      model: await which(), max_tokens: 4000, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default', system: RULE,
      output_config: { effort: 'low', format: betaJSONSchemaOutputFormat({ type: 'object', additionalProperties: false, required: ['title', ...ids], properties: { title: str, ...props } }) },
      messages: [{ role: 'user', content: `게임: ${game}\n숫자: ${JSON.stringify(facts)}\n문장을 쓸 항목:\n${lines.map(l => `${l.id}: ${l.k} ${l.v}`).join('\n')}` }],
    });
    if (r.stop_reason !== 'end_turn' || !r.parsed_output) throw Error('ai ' + r.stop_reason);
    const o = r.parsed_output, ok = (s, n) => typeof s === 'string' && s.trim() && s.length <= n && !BAD.test(s) ? s.trim() : '';
    return { title: ok(o.title, 24), t: Object.fromEntries(ids.map(i => [i, ok(o[i], 70)]).filter(x => x[1])), used: r.usage && [r.usage.input_tokens, r.usage.output_tokens] };
  };
}
