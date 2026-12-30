#!/usr/bin/env python3
"""메이플 월드 자료(calc/mworld-data.js) 만들기. 한 번 만들면 다시 돌릴 일이 거의 없어요.
   쓰는 법: python3 -I scripts/build-mworld.py 받아둘폴더
   어디서: maplestory.io (팬들이 게임 파일에서 꺼낸 자료). 빅뱅 전 마지막 글로벌판(GMS 92)의 숫자에 한국판(KMS 284) 이름을 번호로 맞춰요.
           빅뱅 때 이름이 바뀐 옛 빅토리아 맵 이름은 mapledb.kr 맵 목록에서 이름만 가져와요.
   무엇만: 이름과 숫자(레벨, 체력, 드랍, 맵 연결)만. 그림과 설명 글은 앱에 넣지 않아요. 자료의 주인은 넥슨이에요.
   받은 것은 폴더의 out.jsonl 에 남아서, 끊겨도 이어서 받아요 (한 번에 여섯 개씩 천천히)"""
import json, os, re, sys, html, threading, time, urllib.request, urllib.error
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
D = sys.argv[1]; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = 'https://maplestory.io/api/'
done, miss, lock = {}, [], threading.Lock(); LOG = os.path.join(D, 'out.jsonl')
if os.path.exists(LOG):
    for l in open(LOG):
        k, v = json.loads(l); done[k] = v
SKIP = {'frameBooks', 'framebooks', 'icon', 'iconRaw', 'messages', 'sample', 'images'}
def strip(o): return {k: strip(v) for k, v in o.items() if k not in SKIP} if isinstance(o, dict) else [strip(x) for x in o] if isinstance(o, list) else o
def small(m):
    L = lambda k: [x for x in m.get(k) or [] if x and not x.get('hidden')]
    return {'t': m.get('isTown'), 'r': m.get('returnMap'), 'm': dict(Counter(str(x['id']) for x in L('mobs'))), 'n': [x['id'] for x in L('npcs')], 'p': sorted({p['toMap'] for p in L('portals') if p.get('toMap') not in (None, 999999999)}), 'sw': m.get('isSwim')}
def web(u, wait=60): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (compatible; data-helper)', 'Accept-Encoding': 'identity'}), timeout=wait).read()
def get(p):
    if p in done: return done[p]
    soft = '/quest/' in p                          # 몇몇 퀘스트는 서버가 끝없이 멈춰서, 기다리지 않고 빼요
    for i in range(1 if soft else 4):
        try: v = json.loads(web(B + p, 4 if soft else 60)); break
        except urllib.error.HTTPError as e:
            if e.code in (400, 404, 500): v = None; break
        except Exception: pass
        time.sleep(.5 if soft else 4 * (i + 1))
    else:
        if soft: miss.append(p); return None
        raise SystemExit('받지 못했어요: ' + p)
    v = small(v) if v and '/map/' in p else strip(v)
    with lock:
        done[p] = v; f.write(json.dumps([p, v], ensure_ascii=False) + '\n'); f.flush()
    return v
def lst(name, p):
    fn = os.path.join(D, name)
    if not os.path.exists(fn): open(fn, 'wb').write(web(p if p.startswith('http') else B + p))
    return fn
def J(name, p): return json.load(open(lst(name, p)))
def run(L, k=6):
    with ThreadPoolExecutor(k) as e: return list(e.map(get, L))
f = open(LOG, 'a')

# ---------- 받기 ----------
gi = {x['id']: x for x in J('gitem.json', 'GMS/92/item/list')}; ki = {x['id']: x for x in J('kitem.json', 'KMS/284/item/list')}
gmob = J('gmob92.json', 'GMS/92/mob'); km = {x['id']: x['name'] for x in J('kmob284.json', 'KMS/284/mob')}
kp = {x['id']: x for x in J('kmap.json', 'KMS/284/map')}; gp = {x['id'] for x in J('gmap.json', 'GMS/92/map')}
kq = {x['id']: x['name'] for x in J('kquest.json', 'KMS/284/quest')}; gq = J('gquest.json', 'GMS/92/quest'); kn = {x['id']: x['name'] for x in J('knpc.json', 'KMS/284/npc') if x.get('name')}
old = {int(b): html.unescape(a) for a, b in re.findall(r'alt="([^"]*?) 이미지" name="(\d+)"', open(lst('mapledb.html', 'https://mapledb.kr/map.php')).read())}
W = 'wz/GMS/92/String/MonsterBook.img/'; book = J('mb.json', W.rstrip('/'))['children']
ids = [x['id'] for x in gmob if x['id'] in km]; mobs = {i: v for i, v in zip(ids, run([f'GMS/92/mob/{i}' for i in ids])) if v}
rw = dict(zip(book, run([W + b + '/reward' for b in book])))
pairs = [(int(b), c) for b in book for c in (rw[b] or {}).get('children', [])]
drop = defaultdict(set)
for (b, c), v in zip(pairs, run([f'{W}{b}/reward/{c}' for b, c in pairs])):
    if v: drop[b].add(v['value'])
# 맵은 사냥터에서 시작해 마을에 닿을 때까지 이어진 곳만
ok = {a for a in set(kp) & gp if a < 900000000} | {a for a in set(old) & gp if a < 900000000}
maps, front, far = {}, sorted({a for v in mobs.values() for a in v.get('foundAt') or [] if a in ok}), 0
while front and far < 9:
    got = {a: v for a, v in zip(front, run([f'GMS/92/map/{a}' for a in front])) if v}; maps.update(got); far += 1
    front = sorted({b for a, v in got.items() if not v.get('t') for b in v['p'] + [v.get('r') or 0] if b in ok and b not in maps}); print('맵', len(maps), '다음', len(front), flush=True)
eq = [i for i, x in gi.items() if not x.get('isCash') and i in ki and x['typeInfo']['overallCategory'] == 'Equip']; equip = {i: v for i, v in zip(eq, run([f'GMS/92/item/{i}' for i in eq])) if v}
# 퀘스트는 9000번 앞만: 뒤쪽은 이벤트 · 시그너스 · 아란 · 에반 · 훈장이라 이 월드들에 없어요
qi = [x['id'] for x in gq if x['id'] in kq and x['id'] < 9000]; quest = {i: v for i, v in zip(qi, run([f'GMS/92/quest/{i}' for i in qi], 4)) if v}
# 서버가 멈추는 퀘스트는 원래 자료(wz)를 한 칸씩 읽어서 같은 모양으로 맞춰요
def node(p):
    v = get(p)
    return None if not v else v['value'] if 'value' in v else {c: node(p + '/' + c) for c in v['children'] if c not in ('0s', 'info', 'message', 'startscript', 'endscript')}
def raw(i):
    W = 'wz/GMS/92/Quest/'; a, b, c = node(f'{W}Check.img/{i}/0') or {}, node(f'{W}Check.img/{i}/1') or {}, node(f'{W}Act.img/{i}/1') or {}
    L = lambda o, k: [x for x in (o.get(k) or {}).values() if isinstance(x, dict)]
    return {'requirementToStart': {'npcId': a.get('npc'), 'levelMinimum': a.get('lvmin'), 'levelMaximum': a.get('lvmax'), 'endTime': a.get('end'), 'jobs': list((a.get('job') or {}).values()), 'quests': L(a, 'quest')},
            'requirementToComplete': {'npcId': b.get('npc'), 'items': L(b, 'item'), 'mobs': L(b, 'mob')}, 'rewardOnComplete': {'exp': c.get('exp'), 'meso': c.get('money'), 'items': L(c, 'item')}}
late = [int(p.split('/')[-1]) for p in miss]; print('한 칸씩 읽을 퀘스트', len(late), flush=True)
with ThreadPoolExecutor(6) as e: quest.update(zip(late, e.map(raw, late)))


# ---------- 줄이기 ----------
tidy = lambda s: re.sub(r'\s+', ' ', re.sub(r'^\[★\]\s*|\(삭제대상\)|<입장맵>|\[(스킬북|마스터리북)\](?=\S)', lambda m: f'[{m[1]}] ' if m[1] else '', s or '')).strip()
KIND = {'Belt': '벨트', 'Earrings': '귀고리', 'Eye Decoration': '눈장식', 'Face Accessory': '얼굴장식', 'Medal': '훈장', 'Pendant': '펜던트', 'Ring': '반지', 'Shoulder Accessory': '어깨장식', 'Bottom': '하의', 'Cape': '망토', 'Glove': '장갑', 'Hat': '모자', 'Overall': '전신', 'Shield': '방패', 'Shoes': '신발', 'Top': '상의',
        'Dagger': '단검', 'Katara': '블레이드', 'One-Handed Axe': '한손도끼', 'One-Handed Blunt Weapon': '한손둔기', 'One-Handed Sword': '한손검', 'Staff': '스태프', 'Wand': '완드', 'Bow': '활', 'Claw': '아대', 'Crossbow': '석궁', 'Gun': '건', 'Knuckle': '너클', 'Pole Arm': '폴암', 'Spear': '창', 'Two-Handed Axe': '두손도끼', 'Two-Handed Blunt': '두손둔기', 'Two-Handed Sword': '두손검', 'Thrown': '표창', 'Bullet': '불릿', 'Arrow': '화살', 'Crossbow Bolt': '화살'}
JOB = {'Warrior': 1, 'Magician': 2, 'Bowman': 4, 'Thief': 8, 'Pirate': 16}
STAT = [('incSTR', 's'), ('incDEX', 'd'), ('incINT', 'i'), ('incLUK', 'l'), ('incPAD', 'a'), ('incMAD', 'm'), ('incPDD', 'p'), ('incMDD', 'q'), ('incACC', 'c'), ('incEVA', 'e'), ('incMHP', 'h'), ('incMMP', 'n'), ('incSpeed', 'v'), ('incJump', 'j')]
def kind(i):
    t = gi[i]['typeInfo']; o, c, s = t['overallCategory'], t['category'], t['subCategory']
    if 'Scroll' in c: return '주문서'
    if c == 'Tablet': return '연성서'
    if o == 'Equip': return KIND.get(s)
    if c == 'Projectile': return KIND.get(s, '화살')
    if s == 'Mastery Book': return '스킬북'
    if s == 'Monster Card': return None
    if c == 'Consumable': return '소비'
    if o == 'Setup': return '의자' if s == 'Chair' else '기타'
    if c == 'Crafting': return '제작'
    return '기타' if o in ('Etc', 'Use') else None
WORD = [(r'w(?:eapon|\.)?\s*att(?:ack|\.)?', 'a'), (r'magic(?:al)?\s*att(?:ack|\.)?|m(?:agic)?\.?\s*att\.?', 'm'), (r'w(?:eapon|\.)?\s*def(?:ense|\.)?', 'p'), (r'magic(?:al)?\s*def(?:ense|\.)?|m\.\s*def\.?', 'q'), (r'max\s*hp', 'h'), (r'max\s*mp', 'n'), (r'str(?:ength)?', 's'), (r'dex', 'd'), (r'int', 'i'), (r'luk|luck', 'l'), (r'acc(?:uracy|\.)?', 'c'), (r'avoid(?:ability|\.)?', 'e'), (r'speed', 'v'), (r'jump', 'j')]
def scroll(d):
    """영어 설명에서 성공률, 오르는 스탯, 실패하면 부서질 확률만 숫자로"""
    d = d.replace('\\n', '\n').replace('\\r', ''); m = re.search(r'success\s*rate\s*:?\s*(\d+)\s*%', d, re.I)
    if not m: return None
    b = re.search(r'destroyed\s*(?:at|in)\s*(?:a|an)?\s*(\d+)\s*%', d, re.I); rest = d[m.end():]; out = {}
    for w, k in WORD:
        x = re.search(r'(?<![a-z])(?:' + w + r')[\s,]*\+\s*(\d+)', rest, re.I)
        if x: out[k] = int(x[1])
    return [int(m[1]), ''.join(k + str(v) for k, v in out.items()), int(b[1]) if b else 0]

# 이름 · 레벨 · 체력 · 경험치가 같은 몬스터는 번호가 달라도 하나로 (몬스터북에 있는 번호가 먼저)
same = {}
for i in sorted(mobs, key=lambda i: (i not in drop, i)):
    m = mobs[i]['meta']; same.setdefault((tidy(km[i]).replace(' ', ''), m.get('level'), m.get('maxHP'), m.get('exp')), i)
def one(i): m = mobs[i]['meta']; return same[(tidy(km[i]).replace(' ', ''), m.get('level'), m.get('maxHP'), m.get('exp'))]
hunt = {}
for a, m in maps.items():
    c = Counter()
    for i, n in m['m'].items():
        if int(i) in mobs and mobs[int(i)]['meta'].get('level'): c[one(int(i))] += n
    if c: hunt[a] = c
# 이벤트 집과 에반 농장은 빼요 (이름이 뜻 없는 곳이고 월드에 없어요)
for a in list(hunt):
    if 100000001 < a < 100000010 or 100030000 < a < 100031000: del hunt[a]
# 시간마다 나오는 보스는 맵 자료에 없어서 직접 적어요 (빅뱅 전부터 알려진 자리)
BOSS = {2220000: [104000400], 3220000: [101030404], 3220001: [260010201], 4220000: [230020100], 5220000: [110040000], 5220001: [110040000], 5220002: [100040105, 100040106], 5220003: [220050000, 220050100, 220050200],
        5220004: [251010102], 6220000: [107000300], 6220001: [221040301], 7220000: [250010304], 7220001: [222010310], 7220002: [250010503, 250010504], 8220000: [200010300], 8220001: [211040101], 8220002: [261030000],
        8220003: [240040401], 8220004: [270010500], 8220005: [270020500], 8220006: [270030500], 8500002: [220080001], 8800002: [280030000], 8810018: [240060200]}
for i, L in BOSS.items():
    for a in L:
        if i in mobs and a in maps: hunt.setdefault(a, Counter())[one(i)] += 1
seen = {i for c in hunt.values() for i in c}
base = {}                                         # 몬스터북에 없는 번호는 같은 이름 · 같은 레벨의 책 번호로
for b in drop:
    if b in mobs: base[(tidy(km[b]), mobs[b]['meta'].get('level'))] = b
use = [i for i in mobs if one(i) == i and mobs[i]['meta'].get('level') and (i in seen or i in drop or (mobs[i]['meta'].get('isBoss') and mobs[i].get('foundAt')))]
def dr(i): return drop.get(i) or drop.get(base.get((tidy(km[i]), mobs[i]['meta']['level'])), set())

# 맵: 사냥터와 마을, 그리고 마을에서 사냥터까지 가는 길에 있는 맵
def mname(a):
    if a in old: s, _, n = old[a].partition(':'); return tidy(s), re.sub(r'\s+(?=[IVX]+$)', '', tidy(n))
    return tidy(kp[a].get('streetName')), tidy(kp[a].get('name'))
side = defaultdict(set)
for a, m in maps.items():
    for b in m['p']:
        if b in maps and b != a: side[a].add(b); side[b].add(a)      # 나가는 문만 적힌 맵이 있어서 양쪽 다
towns = [a for a, m in maps.items() if m.get('t') and m.get('n') and a % 100 == 0]
keep, frm = set(towns) | set(hunt), {}
q = list(towns); frm = {t: None for t in towns}
for a in q:                                       # 모든 마을에서 한꺼번에 퍼져 나가기
    for b in sorted(side[a]):
        if b not in frm: frm[b] = a; q.append(b)
for a in hunt:
    while frm.get(a) is not None: a = frm[a]; keep.add(a)
keep |= {maps[a]['r'] for a in hunt if maps[a].get('r') in maps}
keep = {a for a in keep if a in old or kp[a].get('name')}
npcat = defaultdict(list)
for a, m in maps.items():
    for n in m['n']:
        if a in keep: npcat[n].append(a)

need, give = set(), set()
def li(o): return [[x['id'], x.get('count', 1)] for x in (o or {}).get('items') or [] if x.get('id') in ki and kind(x['id'])]
Q = []
for i, v in sorted(quest.items()):
    s, e, r, r0 = v.get('requirementToStart') or {}, v.get('requirementToComplete') or {}, v.get('rewardOnComplete') or {}, v.get('rewardOnStart') or {}
    nm = tidy(kq[i]); want = [x for x in li(e) if x[1] > 0]; kill = [[one(x['id']), x.get('count', 1)] for x in e.get('mobs') or [] if x.get('id') in mobs]; prize = [x for x in li(r) if x[1] > 0]
    exp, meso = r.get('exp') or 0, r.get('meso') or r.get('mesos') or 0
    if s.get('startTime') or s.get('endTime'): continue      # 날짜가 있는 이벤트 퀘스트
    if not nm or not (want or kill or exp or prize) or s.get('npcId') not in kn: continue
    lo, hi = s.get('levelMinimum') or 0, s.get('levelMaximum') or 0; jb = 0
    for j in s.get('jobs') or []: jb |= 32 if j == 0 or j == 1000 or j == 2000 or j == 2001 else (1 << (j // 100 % 10 - 1) if 1 <= j // 100 % 10 <= 5 and j < 600 else 64)
    need |= {x[0] for x in want}; give |= {x[0] for x in prize}
    pre = [x['id'] for x in s.get('quests') or [] if x.get('state') == 2 and x['id'] in quest]
    Q.append([i, nm, lo, hi, s['npcId'], jb, want, kill, exp, meso, prize, pre])

items = {}
for i, x in gi.items():
    if i not in ki or x.get('isCash') and x['typeInfo']['overallCategory'] == 'Equip': continue
    k = kind(i)
    if not k: continue
    items[i] = k
got = set().union(*[dr(i) for i in use]) | need | give
rows = []
for i, k in sorted(items.items()):
    o = gi[i]['typeInfo']['overallCategory']; d = gi[i].get('desc') or ''; ex = []
    if o == 'Equip':
        m = (equip.get(i) or {}).get('metaInfo') or {}; st = ''.join(c + str(m[a]) for a, c in STAT if m.get(a))
        if k == '훈장' and i not in got or not st and i not in got: continue
        jb = m.get('reqJob') or 0; jb = 0 if jb < 0 else jb
        rq = ''.join(c + str(m[a]) for a, c in (('reqSTR', 's'), ('reqDEX', 'd'), ('reqINT', 'i'), ('reqLUK', 'l')) if m.get(a))
        ex = [m.get('reqLevel') or 0, jb, st, rq, m.get('tuc') or 0, m.get('attackSpeed') or 0, m.get('price') or 0]
    elif k == '주문서':
        s = scroll(d)
        if not s: continue
        ex = s
    elif i not in got: continue
    elif k == '소비':
        h, mp = re.search(r'(\d+)\s*(?:of\s*)?HP(?! and MP)|HP\s*(?:by|\+)\s*(\d+)', d), re.search(r'(\d+)\s*(?:of\s*)?MP|MP\s*(?:by|\+)\s*(\d+)', d); both = re.search(r'(\d+)\s*(?:of\s*)?(?:both\s*)?HP and MP', d)
        ex = [int(both[1])] * 2 if both else [int(h[1] or h[2]) if h else 0, int(mp[1] or mp[2]) if mp else 0]
        if not any(ex): ex = []
    elif k in ('표창', '불릿'):
        a, l = re.search(r'Attack\s*\+\s*(\d+)', d, re.I), re.search(r'Level Limit\s*:?\s*(\d+)', d, re.I); ex = [int(l[1]) if l else 0, int(a[1]) if a else 0]
    rows.append([i, tidy(ki[i]['name']), k, *ex])
# 이름 · 종류 · 숫자가 같은 아이템은 하나로, 이름만 같은 것은 구할 곳이 있는 쪽만
kin = defaultdict(list); to = {}
for r in rows: kin[(r[1], r[2])].append(r)
rows = []
for L in kin.values():
    A = [r for r in L if r[0] in got] or L[:1]; pick = {}
    for r in A: a = pick.setdefault(json.dumps(r[3:9]), r); to[r[0]] = a[0]
    rows += pick.values()
rows.sort(); have = {r[0] for r in rows}; kinds = sorted({r[2] for r in rows}); streets = sorted({mname(a)[0] for a in keep})
M = []
for i in sorted(use):
    m = mobs[i]['meta']; M.append([i, tidy(km[i]), m['level'], m.get('maxHP') or 0, m.get('exp') or 0, m.get('physicalDamage') or 0, m.get('magicDamage') or 0, m.get('physicalDefense') or 0, m.get('magicDefense') or 0, m.get('accuracy') or 0, m.get('evasion') or 0, (1 if m.get('isUndead') else 0) + (2 if m.get('isBoss') or i in BOSS else 0) + (4 if (m.get('speed') or 0) <= -100 else 0), m.get('elementalAttributes') or '', sorted({to[x] for x in dr(i) if x in to})])
TIDY = {'카오스자쿰의제단': '자쿰의 제단'}        # 옛날에는 자쿰이 하나였어요
P = [[a, streets.index(mname(a)[0]), TIDY.get(mname(a)[1], mname(a)[1]), 1 if maps[a].get('t') else 0, [[i, n] for i, n in sorted(hunt.get(a, {}).items())], sorted(side[a] & keep), 1 if maps[a].get('sw') else 0, maps[a]['r'] if maps[a].get('r') in keep and maps[a]['r'] != a else 0] for a in sorted(keep)]
for q in Q: q[6] = [[to[a], n] for a, n in q[6] if a in to]; q[10] = [[to[a], n] for a, n in q[10] if a in to]
npc = {n: kn[n] for n in {q[4] for q in Q}}
wh = {n: npcat[n][:2] for n in npc if npcat.get(n)}
for r in rows: r[2] = kinds.index(r[2])
out = {'kinds': kinds, 'streets': streets, 'mobs': M, 'maps': P, 'items': rows, 'quests': Q, 'npc': npc, 'at': wh}
js = '/* 메이플 월드 자료. scripts/build-mworld.py 가 만든 파일이라 손으로 고치지 않아요. 빅뱅 전 글로벌판(GMS 92) 숫자 + 한국 이름. 자료의 주인은 넥슨이에요 */\nconst MWD = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ";\nif (typeof module !== 'undefined') module.exports = MWD;\n"
open(os.path.join(HERE, 'calc', 'mworld-data.js'), 'w').write(js)
print('몬스터', len(M), '맵', len(P), '아이템', len(rows), '퀘스트', len(Q), '크기', len(js.encode()) // 1024, 'KB')
