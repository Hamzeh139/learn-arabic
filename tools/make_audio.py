"""Makes the game's voice clips with VoxCPM2. A listening program checks every take, and the best one is kept.

  node tools/list_clips.js > clips.json
  ./venv/bin/python tools/make_audio.py clips.json --models MODELS --work WORK [--only w/cat,q/cat]

MODELS holds two downloads: voice/ (openbmb/VoxCPM2) and ear/ (NAMAA-Space/Cohere-Speech-Tashkeel-2B).
WORK keeps every take and what was heard in it, so a run that stops half-way carries on where it was.
Both programs together do not fit on an 8 GB graphics card, so each round records first and listens after.
"""
import argparse, glob, json, logging, os, re, subprocess, sys, time, warnings
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
warnings.filterwarnings("ignore"); logging.disable(logging.WARNING)
os.environ.update(TOKENIZERS_PARALLELISM="false", HF_HUB_OFFLINE="1", USE_HUB_KERNELS="NO")  # no downloads while it runs
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
MARKS = "\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670"
CARRIER, LIST = "الْكَلِمَةُ هِيَ", "شَمْس، قَمَر، وَرْدَة، كِتَاب."
SAY, SLOW = "قُولُوا مَعِي", "(speaks slowly and very clearly to small children)"   # "say with me": the clearest way to get one short word
ZAATAR = "silly, excited cartoon voice"
ANIMALS = {
    "cat": "A tiny cute kitten character, high sweet childish voice, meowing", "dog": "A happy excited puppy cartoon character, playful energetic voice, barking",
    "cow": "A big slow cow cartoon character, very deep long lazy mooing voice", "sheep": "A silly sheep cartoon character, shaky trembling bleating voice",
    "horse": "A proud playful horse cartoon character, whinnying laughing voice", "chicken": "A nervous fussy hen cartoon character, fast clucking female voice",
    "rooster": "A loud proud rooster cartoon character, crowing at sunrise, shouting", "duck": "A grumpy duck cartoon character, nasal quacking voice",
    "rabbit": "A little girl with a tiny very high voice, fast and cute, like a baby bunny", "goat": "A cheeky goat cartoon character, bleating trembling voice",
    "lion": "A mighty lion king, very deep powerful booming proud male voice", "elephant": "A huge old man with a very deep bass voice, slow, heavy and friendly, like a giant elephant",
    "monkey": "A cheeky little boy with a high squeaky voice, fast and excited, like a monkey", "giraffe": "A tall elegant giraffe, soft graceful dreamy female voice",
    "wolf": "A lonely wolf howling at the moon, long dramatic howl", "bear": "A big cuddly man with a deep bass voice, warm and sleepy, like a bear",
    "camel": "A vain posh camel, proud snobbish theatrical voice", "snake": "A sneaky snake, whispery hissing voice",
    "crocodile": "A silly old crocodile, low raspy worried voice", "fish": "A little fish cartoon character, bubbly tiny voice",
    "whale": "An enormous whale, extremely deep slow echoing voice", "dolphin": "A joyful dolphin cartoon character, high playful laughing voice",
    "octopus": "An excited octopus cartoon character, wobbly funny show-off voice", "turtle": "A very old slow turtle, slow shaky elderly voice",
    "crab": "A small bossy crab cartoon character, sharp quick voice", "shark": "A shark pretending to be nice, deep sweet suspicious male voice",
    "penguin": "A shivering little penguin, cute trembling cold voice", "bee": "A busy tiny bee cartoon character, buzzing high voice",
    "butterfly": "A delicate butterfly, light airy sweet female voice", "frog": "A funny frog cartoon character, croaky throaty voice",
    "bird": "A tiny chirpy bird cartoon character, very high cheerful voice", "ant": "A tiny little girl with a very high voice, shouting proudly like a small hero",
    "spider": "A confused funny spider, scratchy theatrical voice", "snail": "A very slow tired snail, slow breathless voice",
    "owl": "A wise old owl, deep hooting mysterious voice"}
DEEP, HIGH = "cow lion elephant bear whale shark owl crocodile".split(), "cat rabbit monkey fish dolphin penguin bee butterfly bird ant crab".split()  # a squeaky lion will not do
NOISES = set("cat dog cow sheep horse chicken rooster duck goat wolf snake fish crab bee frog bird owl".split())  # moo, buzz: not words, so the listener can only half judge them


# ---------- text ----------
def fix(t):  # "al-" melts into a sun letter, which is then said double
    return re.sub("الْ([تثدذرزسشصضطظلن])(?!\u0651)", lambda m: "ال" + m[1] + "\u0651", t)
def kind(k, t):
    p = k.split("/")[0]
    if p == "a": return "animal"
    if p in ("p", "m"): return "zaatar"
    return "word" if p in ("w", "l") and " " not in t else "sentence"
def bare(t):
    t = re.sub(f"[{MARKS}]", "", t); t = re.sub("[أإآٱ]", "ا", t).replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
    return re.sub("[^\u0621-\u064a]", "", t)
def letters(want, got):
    a, b = bare(want), bare(got); p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return 1 - p[-1] / max(1, len(a))
def vowels(want, got):
    """Share of short vowels heard as written, or None if the letters differ. Word-final ones do not count: a pause drops them."""
    def units(t):
        u = []
        for w in re.sub(f"[^\u0621-\u064a{MARKS} ]", " ", t).split():
            for ch in w:
                if ch not in MARKS: u.append([bare(ch) or ch, set()])
                elif u: u[-1][1].add(ch)
            if u: u[-1].append("end")
        return u
    a, b = units(want), units(got)
    if [x[0] for x in a] != [x[0] for x in b]: return None
    short = set("\u064e\u064f\u0650\u0651"); n = ok = 0
    for x, y in zip(a, b):
        if len(x) > 2 or not x[1] & short: continue
        n += 1; ok += x[1] & short == y[1] & short
    return ok / n if n else 1.0


# ---------- sound ----------
def loud(x, sr, sec): n = int(sec * sr); return np.sqrt(np.convolve(x ** 2, np.ones(n) / n, "same"))
def trim(x, sr, head=.03, tail=.09):
    e = loud(x, sr, .01); on = np.where(e > .018 * e.max())[0]
    if not len(on): return x
    x = x[max(0, on[0] - int(head * sr)): on[-1] + int(tail * sr)].copy(); k, m = int(.01 * sr), int(.05 * sr)
    if len(x) > k + m: x[:k] *= np.linspace(0, 1, k); x[-m:] *= np.linspace(1, 0, m)
    return x
def pieces(x, sr, want):
    """Splits speech at its pauses into exactly `want` pieces, or None when it is not clear which pauses are real."""
    e = loud(x, sr, .012); on = np.where(e > .025 * e.max())[0]
    if len(on) < 2: return None
    gaps = sorted(((on[i + 1] - on[i], on[i], on[i + 1]) for i in np.where(np.diff(on) > .07 * sr)[0]), reverse=True); use = gaps[:want - 1]
    if len(use) < want - 1 or (len(gaps) >= want and use[-1][0] < 1.35 * gaps[want - 1][0]): return None
    cut = [on[0]] + [v for g in sorted(use, key=lambda g: g[1]) for v in g[1:]] + [on[-1]]
    return [x[max(0, cut[2 * i] - int(.04 * sr)): cut[2 * i + 1] + int(.10 * sr)] for i in range(want)]
def parts(x, sr, lo, hi):
    """Cuts speech in two at the longest pause that starts between `lo` and `hi` seconds in: (before, after), or None."""
    e = loud(x, sr, .012); on = np.where(e > .025 * e.max())[0]
    if len(on) < 2: return None
    gaps = [(on[i + 1] - on[i], on[i], on[i + 1]) for i in np.where(np.diff(on) > .05 * sr)[0]]
    near = [g for g in gaps if lo < (g[1] - on[0]) / sr < hi and (on[-1] - g[2]) / sr > .15]
    if not near: return None
    g = max(near); return x[max(0, on[0] - int(.04 * sr)): g[1] + int(.10 * sr)], x[max(0, g[2] - int(.04 * sr)): on[-1] + int(.10 * sr)]
def pitch(f):  # how high the voice is, in Hz; 0 when it is too short or too rough to tell
    import librosa
    x, sr = sf.read(f, dtype="float32"); y = librosa.resample(x, orig_sr=sr, target_sr=16000)
    if len(y) < 2500: return 0
    f0, said, _ = librosa.pyin(y, fmin=62, fmax=700, sr=16000, frame_length=1024); f0 = f0[said]; m = float(np.median(f0)) if len(f0) > 3 else 0
    return round(m, 1) if m > 66 else 0
def bend(k, p):  # the old cartoon trick: big animals play a little slower and deeper, tiny ones faster and higher, if the take needs it
    a = k[2:] if k.startswith("a/") and p else ""
    return max(.74, min(1, 150 / p)) if a in DEEP else min(1.3, max(1, 300 / p)) if a in HIGH else 1
def export(src, dst, rate=1):  # same loudness for every clip
    x, sr = sf.read(src, dtype="float32"); x = trim(x, sr); e = np.abs(x); x = np.tanh(x * .22 / np.sqrt((x[e > .06 * e.max()] ** 2).mean())) * .95
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(round(sr * rate)), "-ac", "1", "-i", "-", "-ar", "44100", "-c:a", "libmp3lame", "-q:a", "5", dst], input=x.astype("<f4").tobytes(), check=True)


# ---------- the two programs ----------
def load_voice(folder):
    import torch
    if not hasattr(torch.jit, "script"): torch.jit.script = lambda f=None, *a, **k: f if f is not None else (lambda g: g)  # gone from new PyTorch; it was only a speed-up
    from voxcpm import VoxCPM
    v = VoxCPM.from_pretrained(folder, load_denoiser=False, optimize=False)
    def speak(seed, **k):
        torch.manual_seed(seed); torch.cuda.manual_seed_all(seed); np.random.seed(seed)
        return np.asarray(v.generate(inference_timesteps=10, **k), dtype="float32")
    return speak, v.tts_model.sample_rate
class Ear:
    def __init__(s, folder):
        import torch
        from transformers import AutoProcessor, CohereAsrForConditionalGeneration
        s.t = torch; s.p = AutoProcessor.from_pretrained(folder)
        s.m = CohereAsrForConditionalGeneration.from_pretrained(folder, dtype=torch.bfloat16, device_map="cuda").eval(); s.start = s.p.get_decoder_prompt_ids(language="ar", punctuation=True)
    def __call__(s, w, sr):
        import librosa
        w = np.pad(librosa.resample(w.astype("float32"), orig_sr=sr, target_sr=16000), 4800)
        f = s.p.feature_extractor([w], sampling_rate=16000, return_tensors="pt", padding="longest", return_attention_mask=True); i = f.pop("audio_chunk_index")
        with s.t.no_grad(): o = s.m.generate(input_features=f["input_features"].to("cuda", s.t.bfloat16), attention_mask=f["attention_mask"].to("cuda"), decoder_input_ids=s.t.tensor([s.start], device="cuda"), max_new_tokens=64)
        t = s.p.decode(o, skip_special_tokens=True, audio_chunk_index=i, language="ar"); return t[0] if isinstance(t, (list, tuple)) else t


# ---------- takes and scores ----------
class Studio:
    def __init__(s, a):
        s.a = a; s.takes = a.work + "/takes"; os.makedirs(s.takes, exist_ok=True); os.makedirs(a.work + "/whole", exist_ok=True); s.path = a.work + "/scores.json"
        s.clips = {k: fix(t) for k, t in json.load(open(a.clips, encoding="utf8")).items() if not a.only or k in a.only.split(",")}
        s.scores = json.load(open(s.path, encoding="utf8")) if os.path.exists(s.path) else {}
        s.refs = {n: f"{a.work}/{n}.wav" for n in ("teacher", "zaatar")}
        for n, f in s.refs.items():
            if not os.path.exists(f): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{HERE}/voices/{n}.mp3", "-ac", "1", f], check=True)
    def pal(s, k, n=0):   # one of the clearest words that start with this letter, but not with its whole name ("ta, ta'ira" sounds like a stutter)
        name = bare(s.clips[k]); same = [w for w in s.clips if w[:2] == "w/" and " " not in s.clips[w] and bare(s.clips[w])[0] == name[0] and bare(s.clips[w])[:2] != name[:2]]
        same.sort(key=lambda w: -max([s.value(w, r)[0] for r in s.scores.get(w, {}).values()] or [0])); return same[n % min(3, len(same))]
    def file(s, k, m, n): return f"{s.takes}/{k.replace('/', '~')}@{m}{n}.flac"
    def save(s):
        with open(s.path + ".new", "w", encoding="utf8") as f: json.dump(s.scores, f, ensure_ascii=False, indent=0)
        os.replace(s.path + ".new", s.path)

    def value(s, k, r):
        """How good a take is, whether it is good enough to stop recording, and whether it is at least surely right."""
        t = s.clips[k]; kd = kind(k, t); drift = 0; p = r["pitch"]; mid = s.mid.get("zaatar" if kd == "zaatar" else "teacher")
        if kd == "animal": p *= bend(k, p); drift = max(0, np.log2(p / 180)) if p and k[2:] in DEEP else max(0, np.log2(270 / p)) if p and k[2:] in HIGH else 0
        elif mid and p: drift = max(0, abs(np.log2(p / mid)) - (.45 if kd == "zaatar" else .35))   # wandered off into another voice
        if kd == "word": v, great, fine = (letter_score if k[:2] == "l/" else word_score)(t, r["heard"], r["sec"]); return v - 1.5 * drift, great and drift < .1, fine and drift < .3
        n = len(re.sub("[\u0652 !؟،.]", "", t)); pace = r["sec"] / (.25 + .062 * n); slowest = 1.6 if kd == "sentence" else 2.3; off = max(0, .6 - pace, pace - slowest)   # a silly camel may take his time
        lt, vw = letters(t, r["heard"][0]), vowels(t, r["heard"][0])
        fine = lt == 1 and (vw or 0) >= .8 and off < .2; return lt + .6 * (vw or 0) - .6 * off - .05 * abs(pace - 1.1) - drift, fine and vw > .95 and not off and drift < .1, fine and drift < .3
    def ranked(s):
        s.mid = {n: float(np.median(p)) for n, ks in (("teacher", ("word", "sentence")), ("zaatar", ("zaatar",)))
                 if (p := [r["pitch"] for k in s.clips for r in s.scores.get(k, {}).values() if kind(k, s.clips[k]) in ks and r["pitch"]])}
        return {k: sorted(((*s.value(k, r), f, r) for f, r in s.scores.get(k, {}).items()), key=lambda x: -x[0]) for k in s.clips}

    def plan(s, r):
        best, todo = s.ranked(), []
        for k, t in s.clips.items():
            kd = kind(k, t)
            if r and any(x[1] or (r > 2 and x[2]) for x in best[k]): continue   # after three rounds, settle for surely right
            if k[:2] == "l/": todo += [(k, "K", 4 * r + i) for i in (1, 2, 3, 4)] + ([(k, "Y", r)] if r else [])
            elif kd == "word": todo += [(k, "Y", 4 * r + i) for i in (-3, -2, -1, 0)] if r else [(k, "C", i) for i in (1, 2, 3)]
            elif kd == "animal": todo += [(k, "S", i) for i in range(6 * r + 1, 6 * r + 7)] if r < (1 if k[2:] in NOISES else 3) else []   # each take invents a new voice, so try plenty
            else: todo += [(k, "S", i) for i in ((1, 2) if not r else range(3 * r, 3 * r + 3))]
        return [x for x in todo if not os.path.exists(s.file(*x))]

    def record(s):
        s.ranked(); speak, sr = load_voice(s.a.models + "/voice"); todo = json.load(open(s.a.work + "/todo.json")); t0 = time.time()
        said = {n: f"{s.a.work}/{n}.wav" for n in ("carrier", "list")}
        for n, t in (("carrier", CARRIER), ("list", LIST)):
            if not os.path.exists(said[n]): sf.write(said[n], trim(speak(5, text=t, reference_wav_path=s.refs["teacher"]), sr), sr)
       
        for i, (k, m, n) in enumerate(todo, 1):
            t, f = s.clips[k], s.file(k, m, n); kd = kind(k, t)
            if os.path.exists(f): continue
            quick = dict(cfg_value=2.2, retry_badcase=False, max_len=80, reference_wav_path=s.refs["teacher"])
            try:
                # A word on its own comes out mumbled. Said at the end of "the word is: ...", or as one more in a list, it is clear.
                if m in "CYK":
                    text, lo, hi, keep = {"C": (f"{CARRIER}: {t}.", .95, 1.7, 1), "Y": (f"{SLOW}{SAY}: {t}.", .5, 1.15, 1), "K": (f"{SLOW}{t}، {s.clips[s.pal(k, n)] if m == 'K' else ''}.", .15, 1.5, 0)}[m]
                    whole = speak(n, text=text, **quick); p = parts(whole, sr, lo, hi); x = p[keep] if p else np.zeros(100, "f4")
                    if p and m != "C": sf.write(f.replace("/takes/", "/whole/"), trim(whole, sr), sr, format="FLAC")
                elif m == "A": x = speak(n, text=t + ".", prompt_wav_path=said["list"], prompt_text=LIST, **quick)
                elif kd == "animal": x = speak(n, text=f"({ANIMALS[k[2:]]}){t}", cfg_value=2.0)
                elif kd == "zaatar": x = speak(n, text=(f"({ZAATAR})" if n < 3 or n % 2 else "") + t, cfg_value=2.0, reference_wav_path=s.refs["zaatar"])   # without the extra push he is less silly but clearer
                else: x = speak(n, text=t, cfg_value=2.0, reference_wav_path=s.refs["teacher"])
                sf.write(f + ".new", trim(x, sr), sr, format="FLAC"); os.replace(f + ".new", f)
            except Exception as e: print("ERROR", k, m, n, repr(e)[:200], flush=True)
            if i % 100 == 0 or i == len(todo): print(f"  recorded {i} of {len(todo)}, {time.time() - t0:.0f}s", flush=True)

    def hear(s, ear, k, x, sr, whole=None):
        if len(x) < .15 * sr: return dict(sec=round(len(x) / sr, 2), heard=["", ""])
        if kind(k, s.clips[k]) == "word":  # too short to judge alone, so listen to it twice over in two different settings
            c, cr = sf.read(s.a.work + "/carrier.wav", dtype="float32"); q = np.zeros(int(.28 * sr), "f4")
            if cr != sr: import librosa; c = librosa.resample(c, orig_sr=cr, target_sr=sr)
            if k[:2] == "l/":
                h = [ear(np.concatenate([x, q, s.friend(k, sr)]), sr)]
                if letter_mark(s.clips[k], h[0]) < .8: h = sorted(h + [ear(np.concatenate([x, q, s.friend(k, sr, 1)]), sr)], key=lambda t: -letter_mark(s.clips[k], t))[:1]   # a second opinion, next to another word
                h.append(ear(whole, sr) if whole is not None else "")
            else: h = [ear(np.concatenate([c, q, x, q, x]) if whole is None else whole, sr), ear(np.concatenate([x, q, x, q, x]), sr)]
        else: h = [ear(x, sr)]
        return dict(sec=round(len(x) / sr, 2), heard=h)
    def friend(s, k, sr, n=0):
        w = s.pal(k, n); f = max(s.scores[w], key=lambda f: s.value(w, s.scores[w][f])[0]); x, r = sf.read(f"{s.takes}/{f}", dtype="float32")
        if r != sr: import librosa; x = librosa.resample(x, orig_sr=r, target_sr=sr)
        return x
    def listen(s):
        ear = None; t0 = time.time(); n = 0
        new = [(k, f) for k in s.clips for f in sorted(glob.glob(f"{s.takes}/{glob.escape(k.replace('/', '~'))}@*.flac")) if os.path.basename(f) not in s.scores.get(k, {})]
        new.sort(key=lambda kf: kf[0][:2] == "l/"); s.ranked()   # words first: the letters are heard together with them
        with ProcessPoolExecutor(8) as pool: high = dict(zip((f for _, f in new), pool.map(pitch, [f for _, f in new], chunksize=4)))
        for k, f in new:
            ear = ear or Ear(s.a.models + "/ear"); x, sr = sf.read(f, dtype="float32"); w = f.replace("/takes/", "/whole/"); w = sf.read(w, dtype="float32")[0] if os.path.exists(w) and "@C" not in w else None
            s.scores.setdefault(k, {})[os.path.basename(f)] = dict(s.hear(ear, k, x, sr, w), pitch=high[f]); n += 1
            if n % 100 == 0: s.save()
        s.save(); print(f"  listened to {n}, {time.time() - t0:.0f}s", flush=True)

    def choose(s):
        best = s.ranked(); hand = s.a.work + "/picks.json"
        for k, take in (json.load(open(hand)) if os.path.exists(hand) else {}).items():   # takes picked by hand: {"w/cat": "Y3"}
            if k in best: best[k] = sorted(best[k], key=lambda x: "@" + take + "." not in x[3])
        best = {k: [y for y in x if y[4]["sec"] > .2] for k, x in best.items()}; weak = [(k, x[0] if x else None) for k, x in best.items() if not x or not x[0][2]]
        list(ThreadPoolExecutor(8).map(lambda kv: export(f"{s.takes}/{kv[1][0][3]}", f"{s.a.out}/{kv[0]}.mp3", bend(kv[0], kv[1][0][4]["pitch"])), [kv for kv in best.items() if kv[1]]))
        print(f"wrote {sum(bool(x) for x in best.values())} clips; {len(weak)} need a human ear:")
        for k, x in weak: print(f"  {k}  {s.clips[k]}  heard: {' | '.join(x[4]['heard']) if x else 'nothing'}  ({x[3] if x else '-'}, {x[0] if x else 0:.2f})")

    def verify(s):
        """Listens to the finished files themselves."""
        ear = Ear(s.a.models + "/ear"); out, tally = {}, {}; s.ranked()
        for k, t in s.clips.items():
            f = f"{s.a.out}/{k}.mp3"
            if not os.path.exists(f): print("MISSING", f); continue
            x, sr = sf.read(f, dtype="float32"); r = s.hear(ear, k, x, sr); kd = kind(k, t); kd = "animal noise" if kd == "animal" and k[2:] in NOISES else kd
            r["ok"] = (letter_score if k[:2] == "l/" else word_score)(t, r["heard"], r["sec"])[2] if kd == "word" else letters(t, r["heard"][0]) == 1
            r["text"] = t; out[k] = r; tally.setdefault(kd, []).append(r["ok"])
        json.dump(out, open(s.a.work + f"/{s.a.report}.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
        print("understood:", ", ".join(f"{k} {sum(v)}/{len(v)}" for k, v in tally.items()), f"| all {sum(map(sum, tally.values()))}/{sum(map(len, tally.values()))}", flush=True)

def letter_mark(t, h):
    w = [x for x in re.sub(f"[^\u0621-\u064a{MARKS} ]", " ", h).split() if bare(x)]
    return 0 if not w else 1 if w[0] == bare(t)[0] else .6 + .4 * (vowels(t, w[0]) or 0) if bare(w[0]) == bare(t) else 0   # often written as just the letter
def letter_score(t, heard, sec):
    """A letter's name is too short to judge alone, so it is heard together with a word that starts with it: "kaf, kalb"."""
    marks = [letter_mark(t, h) for h in heard if h]
    v = marks[0] * 1.5 + (marks[1] if len(marks) > 1 else marks[0] * .8) if marks else 0
    return v - max(0, .34 - sec) * 3 - max(0, sec - 1.2), v > 2.2 and sec > .34, bool(marks) and max(marks) >= .8 and sec > .3
def word_score(t, heard, sec):
    """Two listens: after "the word is ...", and three times in a row. Anything else that is heard, such as a leftover "is", counts against it.
    Returns the score, and whether both listens (or at least the second) got exactly this word."""
    T, marks = bare(t), []
    for i, h in enumerate(heard):
        w = [x for x in re.sub(f"[^\u0621-\u064a{MARKS} ]", " ", h).split() if bare(x)]
        if not i: at = next((j for j, x in enumerate(w) if bare(x) in ("هي", "معي")), 1); w = w[at + 1:]
        hit = [.5 if (o := vowels(t, x)) is None else o for x in w if bare(x) in (T, "ال" + T)]
        if hit: marks.append((.5 + .5 * max(hit)) * len(hit) / len(w) + .1 * min(2 + i, len(hit)))
        else: marks.append(.3 if w and T in bare(" ".join(w)) else 0 if w or i else None)   # None: this listener sometimes stops at "the word is", which says nothing about the word
    after, thrice = marks; off = max(0, abs(sec - .30 - .065 * len(t.replace("\u0652", ""))) - .2)
    near = .3 * max([letters(t, x) for h in heard[1:] for x in h.split()] or [0]) - (.5 if sec < .2 else 0)   # nothing exact: at least prefer the closest
    return (thrice + (.5 if after is None else after) - .4 * off if thrice else near), thrice >= 1.2 and after is not None and after >= 1 and off < .2, thrice >= 1.1 and (after is None or after >= .8)

if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("clips"); p.add_argument("--models", required=True); p.add_argument("--work", required=True)
    p.add_argument("--only", default=""); p.add_argument("--rounds", type=int, default=5); p.add_argument("--out", default=os.path.join(HERE, "..", "audio")); p.add_argument("--report", default="verify"); p.add_argument("--step")
    a = p.parse_args(); s = Studio(a)
    if a.step: getattr(s, a.step)(); sys.exit()
    run = lambda step: subprocess.run([sys.executable, os.path.abspath(__file__), *sys.argv[1:], "--step", step], check=True)
    for r in range(a.rounds):
        todo = Studio(a).plan(r); print(f"round {r + 1}: {len(todo)} takes to record", flush=True)
        if todo: json.dump(todo, open(a.work + "/todo.json", "w")); run("record")
        run("listen")
    run("choose"); run("verify")
