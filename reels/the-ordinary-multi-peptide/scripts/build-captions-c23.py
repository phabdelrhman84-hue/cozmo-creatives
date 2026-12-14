"""Adds Hook C2 and C3 voiceovers (new hooks on the Hook C body) to src/voData.json.

Sentence bounds: pause runs in each recording, checked by DTW-mapping the shared body text
between recordings of the same speaker (see /home/claude/to-reel2). Inside a sentence, phrase
breaks (after ، .. ؟ :) are snapped to the nearest real pause; words are timed by spoken length.
"""
import json, re, os, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
U = '/mnt/user-data/uploads/'

FILES = {'C2': U + 'ab7f1b8f-Hook_C2.wav', 'C3': U + 'b4f63112-Hook_C3.wav'}
# Sentence bounds: Hook C body mapped onto each recording by MFCC DTW, then snapped to the
# nearest energy dip (-55 to -72 dB), see /home/claude/to-reel2.
BOUNDS = {
    'C2': [(0.23, 5.84), (5.84, 10.52), (10.52, 19.73), (19.73, 25.20), (25.20, 29.72), (29.72, 34.41), (34.41, 36.80)],
    'C3': [(0.27, 6.72), (6.72, 11.49), (11.49, 20.86), (20.86, 25.64), (25.64, 30.28), (30.28, 34.56), (34.56, 36.87)],
}
HOOKS = {
    'C2': 'خايفة تطلبي سيروم أونلاين ويطلعلك تقليد؟ عاينيه الأول.. وبعدين ادفعي.',
    'C3': 'سيروم The Ordinary للكثافة الأصلي بـ 910 جنيه.. ومتدفعيش غير لما تعاينيه.',
}
SCENES = ['hook', 'intro', 'ingredients', 'howto', 'consistency', 'trust', 'cta']
SPOKEN_LEN = {'The Ordinary Multi-Peptide': 19, 'Cozmo Station': 11, '910': 11}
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
    low = db < -45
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
BODY = [s['text'] for s in data['C']['sentences'][1:]]
for key, f in FILES.items():
    runs, dur = pause_runs(f)
    texts = [HOOKS[key]] + BODY
    sents = []
    for i, txt in enumerate(texts):
        s0, s1 = BOUNDS[key][i]
        sents.append({'scene': SCENES[i], 'text': txt, 'startMs': round(s0 * 1000), 'endMs': round(s1 * 1000),
                      'pages': time_sentence(txt, s0, s1, runs)})
    data[key] = {'audio': f'vo/vo-{key.lower()}.mp3', 'durationMs': round(dur * 1000), 'sentences': sents}
    print(key, len(runs), [(s['scene'], s['startMs']) for s in sents])
    for s in sents[:1]:
        print([(w['text'], w['startMs']) for p in s['pages'] for w in p['words']])
json.dump(data, open(path, 'w'), ensure_ascii=False, indent=1)
