import subprocess, json, numpy as np, sys

FILES = {
    'A': '/mnt/user-data/uploads/f2414e57-_____1.wav',
    'B': '/mnt/user-data/uploads/ef9752f5-_____2.wav',
    'C': '/mnt/user-data/uploads/e3834cb0-_____3.wav',
}
HOOKS = {
    'A': 'أكتر غلطة بتخلّي سيروم الكثافة ما يبيّنش نتيجة: إنك توقفيه بعد أسبوعين.',
    'B': 'ستة تقنيات في إزازة واحدة.. ليه سيروم ذا أورديناري ده الأشهر لكثافة الشعر؟',
    'C': 'سيروم ذا أورديناري الأصلي للكثافة.. وتقدري تعاينيه قبل ما تدفعي.',
}
BODY = [
    'ده سيروم ذا أورديناري للكثافة، من أشهر سيرومات الشعر في العالم.',
    'فيه ببتيدات ومستخلصات نباتية زي ريدنسل وكابيكسيل وكافيين، بتدعم صحة فروة الراس وبتساعد شعرك يبان أكثف.',
    'كام نقطة على فروة راس نضيفة وناشفة بالليل، دلّكي كويس ومتشطفيهوش.',
    'السر في الاستمرار.. الفرق بيبان مع الوقت، مش من أول أسبوع.',
    'أصلي من موردين موثوقين، والدفع عند الاستلام بعد المعاينة.',
    'اطلبيه دلوقتي من كوزمو ستيشن.',
]

def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def env_db(x, hop=160):  # 10ms frames
    n = len(x) // hop
    fr = x[:n * hop].reshape(n, hop)
    rms = np.sqrt((fr ** 2).mean(1) + 1e-10)
    db = 20 * np.log10(rms)
    k = np.ones(7) / 7
    return np.convolve(db, k, 'same')

def plen(s):
    return len(s.replace(' ', '').replace('.', '').replace('،', '').replace(':', '').replace('؟', ''))

out = {}
for key, f in FILES.items():
    x = load(f)
    db = env_db(x)
    T = len(db) / 100
    # speech start / end
    thr = np.percentile(db, 60) - 25
    voiced = np.where(db > thr)[0]
    t0, t1 = voiced[0] / 100, voiced[-1] / 100
    # candidate dips: local minima over ±15 frames, score = depth below local median
    cands = []
    for i in range(20, len(db) - 20):
        w = db[i - 15:i + 16]
        if db[i] == w.min():
            depth = np.median(db[max(0, i - 60):i + 60]) - db[i]
            # dip width below (median-12)
            cands.append((i / 100, depth))
    sents = [HOOKS[key]] + BODY
    L = np.array([plen(s) for s in sents], float)
    exp = t0 + np.cumsum(L)[:-1] / L.sum() * (t1 - t0)
    cand = [c for c in cands if t0 + 0.8 < c[0] < t1 - 0.8 and c[1] > 6]
    # DP: choose len(exp) cuts, increasing, minimising (time dev)^2 - w*depth
    n, m = len(exp), len(cand)
    INF = 1e18
    best = np.full((n, m), INF)
    prev = np.full((n, m), -1)
    def cost(j, k):
        dt = cand[k][0] - exp[j]
        return (dt / 1.2) ** 2 - 0.08 * cand[k][1]
    for k in range(m):
        best[0, k] = cost(0, k)
    for j in range(1, n):
        for k in range(m):
            c = cost(j, k)
            for p in range(k):
                if cand[k][0] - cand[p][0] < 1.2:
                    continue
                v = best[j - 1, p] + c
                if v < best[j, k]:
                    best[j, k] = v; prev[j, k] = p
    k = int(np.argmin(best[n - 1])); cuts = []
    for j in range(n - 1, -1, -1):
        cuts.append(cand[k]); k = prev[j, k]
    cuts = cuts[::-1]
    bounds = [t0] + [c[0] for c in cuts] + [t1]
    segs = []
    for i, s in enumerate(sents):
        segs.append({'text': s, 'start': round(bounds[i], 2), 'end': round(bounds[i + 1], 2)})
    out[key] = {'duration': round(len(x) / 16000, 2), 'speechStart': round(t0, 2), 'speechEnd': round(t1, 2), 'segments': segs}
    print(key, 'dur', out[key]['duration'], 'speech', round(t0, 2), round(t1, 2))
    for i, s in enumerate(segs):
        print(f"  {s['start']:6.2f}-{s['end']:6.2f} ({s['end']-s['start']:.2f}s, exp {(L[i]/L.sum()*(t1-t0)):.2f}) depth={cuts[i-1][1] if i else 0:.1f}  {s['text'][:40]}")
json.dump(out, open('/home/claude/to-reel/timings.json', 'w'), ensure_ascii=False, indent=1)
