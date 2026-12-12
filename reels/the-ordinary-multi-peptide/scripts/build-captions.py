"""Builds src/voData.json: sentence timings per voiceover + caption pages with per-word timing.

Sentence cut points come from scripts/align.py (pause detection + expected length), with manual
overrides where the detected pauses are clearer (B, C). Words inside a sentence are timed in
proportion to their spoken length, since no speech model is available here.
"""
import json, re, os

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open('/home/claude/to-reel/timings.json'))

OVERRIDE = {
    'B': [5.40, 9.52, 17.80, 22.70, 27.03, 31.43],
    'C': [5.04, 9.73, 18.46, 23.55, 27.85, 32.55],
}

HOOK_DISPLAY = {
    'A': 'أكتر غلطة بتخلّي سيروم الكثافة ما يبيّنش نتيجة: إنك توقفيه بعد أسبوعين.',
    'B': '6 تقنيات في إزازة واحدة.. ليه سيروم The Ordinary ده الأشهر لكثافة الشعر؟',
    'C': 'سيروم The Ordinary الأصلي للكثافة.. وتقدري تعاينيه قبل ما تدفعي.',
}
BODY_DISPLAY = [
    'ده سيروم The Ordinary للكثافة، من أشهر سيرومات الشعر في العالم.',
    'فيه ببتيدات ومستخلصات نباتية زي Redensyl و Capixyl وكافيين، بتدعم صحة فروة الراس وبتساعد شعرك يبان أكثف.',
    'كام نقطة على فروة راس نضيفة وناشفة بالليل، دلّكي كويس ومتشطفيهوش.',
    'السر في الاستمرار.. الفرق بيبان مع الوقت، مش من أول أسبوع.',
    'أصلي من موردين موثوقين، والدفع عند الاستلام بعد المعاينة.',
    'اطلبيه دلوقتي من Cozmo Station.',
]
SCENES = ['hook', 'intro', 'ingredients', 'howto', 'consistency', 'trust', 'cta']
SPOKEN_LEN = {'The Ordinary': 11, 'Redensyl': 7, 'Capixyl': 8, 'Cozmo Station': 11, '6': 4}


def tokens(text):
    out = []
    for w in text.split():
        if re.fullmatch(r'[A-Za-z0-9]+', w) and out and re.fullmatch(r'[A-Za-z0-9 ]+', out[-1]) and out[-1] != '6':
            out[-1] += ' ' + w
        else:
            out.append(w)
    return out


def weight(tok):
    core = re.sub(r'[.،,:؟…]', '', tok)
    if core in SPOKEN_LEN:
        w = SPOKEN_LEN[core]
    else:
        w = len(core)
    if re.search(r'(\.\.|[.،,:؟])$', tok):
        w += 3  # small pause after punctuation
    return max(w, 2)


def pages(toks, max_words=4):
    # break at punctuation first, then by size
    res, cur = [], []
    for t in toks:
        cur.append(t)
        if re.search(r'(\.\.|[.،,:؟])$', t) or len(cur) >= max_words:
            res.append(cur); cur = []
    if cur:
        res.append(cur)
    # merge a lonely trailing word into the previous page
    if len(res) > 1 and len(res[-1]) == 1:
        last = res.pop()
        res[-1] += last
    return res


data = {}
for key in 'ABC':
    t = T[key]
    if key in OVERRIDE:
        cuts = OVERRIDE[key]
    else:
        cuts = [s['start'] for s in t['segments'][1:]]
    bounds = [0.0] + cuts + [t['speechEnd']]
    texts = [HOOK_DISPLAY[key]] + BODY_DISPLAY
    sents = []
    for i, txt in enumerate(texts):
        s0, s1 = bounds[i], bounds[i + 1]
        tk = tokens(txt)
        ws = [weight(x) for x in tk]
        # speech fills ~92% of the slot (tail pause before next sentence)
        span = (s1 - s0) * (0.92 if i < len(texts) - 1 else 1.0)
        acc, words = 0.0, []
        tot = sum(ws)
        for x, w in zip(tk, ws):
            st = s0 + acc / tot * span
            acc += w
            words.append({'text': x, 'startMs': round(st * 1000), 'endMs': round((s0 + acc / tot * span) * 1000)})
        pg = []
        idx = 0
        for p in pages(tk):
            ww = words[idx: idx + len(p)]
            idx += len(p)
            pg.append({'startMs': ww[0]['startMs'], 'endMs': ww[-1]['endMs'], 'words': ww})
        sents.append({'scene': SCENES[i], 'text': txt, 'startMs': round(s0 * 1000), 'endMs': round(s1 * 1000), 'pages': pg})
    data[key] = {'audio': f'vo/vo-{key.lower()}.mp3', 'durationMs': round(t['duration'] * 1000), 'sentences': sents}
    print(key, [(s['scene'], s['startMs'], s['endMs']) for s in sents])

json.dump(data, open(os.path.join(HERE, '..', 'src', 'voData.json'), 'w'), ensure_ascii=False, indent=1)
