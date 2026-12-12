"""Adds PAS (P1-P3) and BAB (B1-B3) voiceovers to src/voData.json.

Sentence bounds: pause runs in each recording, checked by DTW-mapping the shared body text
between recordings of the same speaker (see /home/claude/to-reel2). Inside a sentence, phrase
breaks (after ، .. ؟ :) are snapped to the nearest real pause; words are timed by spoken length.
"""
import json, re, os, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
U = '/mnt/user-data/uploads/'
FILES = {'P1': U + '68532ced-pas_1.wav', 'P2': U + '9b2cadd5-pas_2.wav', 'P3': U + 'd1423c8b-pas_3.wav',
         'B1': U + '2fbab8a4-bab1.wav', 'B2': U + '099b88dc-bab2.wav', 'B3': U + '8615325a-bab_3.wav'}
BOUNDS = {
    'P1': [(0.01, 3.97), (4.40, 11.07), (11.31, 19.68), (19.95, 24.10), (24.31, 28.42), (28.59, 34.01)],
    'P2': [(0.01, 4.45), (4.51, 11.97), (12.16, 21.12), (21.24, 25.50), (25.50, 30.16), (30.16, 35.99)],
    'P3': [(0.26, 3.27), (3.65, 11.99), (12.15, 21.29), (21.49, 26.15), (26.30, 31.10), (31.10, 37.56)],
    'B1': [(0.39, 4.44), (4.50, 9.87), (10.12, 15.14), (15.47, 24.10), (24.23, 27.48), (27.64, 34.31)],
    'B2': [(0.26, 4.02), (4.25, 10.45), (10.54, 15.58), (15.73, 25.01), (25.17, 28.34), (28.50, 35.71)],
    'B3': [(0.27, 6.93), (7.06, 12.51), (12.79, 17.78), (18.16, 27.26), (27.44, 31.00), (31.10, 38.42)],
}
HOOKS = {
    'P1': 'لو غيّرتي السيروم كذا مرة ومحسّيتيش بفرق.. استنّي ثانية.',
    'P2': 'أغلى غلطة في روتين الشعر؟ إنك تغيّري المنتج كل شهر.',
    'P3': 'صرفتي قبل كده على سيروم وطلع مش أصلي؟',
    'B1': 'كان روتين شعرك كله تجارب.. ودلوقتي بقى خطوة واحدة.',
    'B2': 'زمان: درج مليان منتجات شعر.. دلوقتي: إزازة واحدة.',
    'B3': 'قبل: كل ليلة محتارة تحطي إيه على شعرك. بعد: دقيقة واحدة قبل النوم.',
}
PAS = ['والنتيجة؟ فلوس بتروح، وروتين بيتغيّر كل شهر، وكل مرة مش متأكدة المنتج أصلي ولا تقليد.',
       'سيروم The Ordinary Multi-Peptide الأصلي.. تركيبة ببتيدات ومكونات نباتية مركّزة، بتدعم كثافة ومظهر الشعر.',
       'كام نقطة على فروة ناشفة قبل النوم، دلّكي دقيقة، ومن غير شطف.',
       'والسر مش في كمية المنتج.. السر إنك تستمري كل يوم.',
       'اطلبيه من Cozmo Station.. أصلي، والدفع عند الاستلام بعد ما تعايني. اللينك تحت.']
BAB = ['زمان؟ كل شهر منتج جديد، وفلوس بتروح، وروتين عمره ما ثبت.',
       'دلوقتي؟ خطوة واحدة كل ليلة، وإنتي متطمنة إن المنتج أصلي.',
       'والفرق؟ سيروم The Ordinary Multi-Peptide.. ببتيدات ومكونات نباتية مركّزة، بتدعم كثافة ومظهر الشعر مع الاستمرار.',
       'كام نقطة على فروة ناشفة قبل النوم، دلّكي دقيقة، ومن غير شطف.',
       'اطلبيه من Cozmo Station.. أصلي، والدفع عند الاستلام بعد ما تعايني. اللينك تحت.']
SCENES = {'P': ['hook', 'pain', 'ingredients', 'howto', 'consistency', 'cta'],
          'B': ['hook', 'before', 'after', 'ingredients', 'howto', 'cta']}
SPOKEN_LEN = {'The Ordinary Multi-Peptide': 19, 'Cozmo Station': 11}
PUNCT = r'(\.\.|[.،,:؟])$'


def tokens(text):
    out = []
    for w in text.split():
        if re.fullmatch(r'[A-Za-z0-9\-]+[.،]*', w) and out and re.fullmatch(r'[A-Za-z0-9\- ]+', out[-1]):
            out[-1] += ' ' + w
        else:
            out.append(w)
    return out


def weight(tok):
    core = re.sub(r'[.،,:؟…]', '', tok)
    return max(SPOKEN_LEN.get(core, len(core)), 2)


def pause_runs(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    n = len(x) // 160
    db = 20 * np.log10(np.sqrt((x[:n * 160].reshape(n, 160) ** 2).mean(1) + 1e-10))
    low = db < np.percentile(db, 5) + 12
    runs, i = [], 0
    while i < n:
        if low[i]:
            j = i
            while j < n and low[j]:
                j += 1
            if j - i >= 8:
                runs.append((i / 100, j / 100))
            i = j
        else:
            i += 1
    return runs, len(x) / 16000


def pages(toks, max_words=4):
    res, cur = [], []
    for t in toks:
        cur.append(t)
        if re.search(PUNCT, t) or len(cur) >= max_words:
            res.append(cur); cur = []
    if cur:
        res.append(cur)
    merged = []
    for p in res:
        if merged and len(p) == 1 and len(merged[-1]) < 4 and not re.search(PUNCT, merged[-1][-1]):
            merged[-1] += p
        else:
            merged.append(p)
    if len(merged) > 1 and len(merged[-1]) == 1:
        last = merged.pop(); merged[-1] += last
    return merged


def time_sentence(txt, s0, s1, runs):
    tk = tokens(txt)
    # phrases split at punctuation
    phrases, cur = [], []
    for t in tk:
        cur.append(t)
        if re.search(PUNCT, t):
            phrases.append(cur); cur = []
    if cur:
        phrases.append(cur)
    pw = [sum(weight(t) for t in p) for p in phrases]
    tot = sum(pw)
    inner = [r for r in runs if s0 + 0.2 < r[0] and r[1] < s1 - 0.2]
    edges = [(s0, s0)]
    acc = 0
    for k in range(len(phrases) - 1):
        acc += pw[k]
        e = s0 + acc / tot * (s1 - s0)
        near = [r for r in inner if abs((r[0] + r[1]) / 2 - e) < 0.7 and r[0] > edges[-1][1] + 0.3]
        if near:
            r = min(near, key=lambda r: abs((r[0] + r[1]) / 2 - e))
            edges.append((r[0], r[1]))
        else:
            edges.append((e, e))
    edges.append((s1, s1))
    words = []
    for k, p in enumerate(phrases):
        a, b = edges[k][1], edges[k + 1][0]
        ws = [weight(t) for t in p]
        acc2 = 0
        for t, w in zip(p, ws):
            st = a + acc2 / sum(ws) * (b - a)
            acc2 += w
            words.append({'text': t, 'startMs': round(st * 1000), 'endMs': round((a + acc2 / sum(ws) * (b - a)) * 1000)})
    pg, idx = [], 0
    for p in pages(tk):
        ww = words[idx: idx + len(p)]; idx += len(p)
        pg.append({'startMs': ww[0]['startMs'], 'endMs': ww[-1]['endMs'], 'words': ww})
    return pg


path = os.path.join(HERE, '..', 'src', 'voData.json')
data = json.load(open(path))
for key, f in FILES.items():
    runs, dur = pause_runs(f)
    texts = [HOOKS[key]] + (PAS if key[0] == 'P' else BAB)
    sents = []
    for i, txt in enumerate(texts):
        s0, s1 = BOUNDS[key][i]
        sents.append({'scene': SCENES[key[0]][i], 'text': txt, 'startMs': round(s0 * 1000), 'endMs': round(s1 * 1000),
                      'pages': time_sentence(txt, s0, s1, runs)})
    data[key] = {'audio': f'vo/vo-{key.lower()}.mp3', 'durationMs': round(dur * 1000), 'sentences': sents}
    print(key, [(s['scene'], s['startMs']) for s in sents])
json.dump(data, open(path, 'w'), ensure_ascii=False, indent=1)
