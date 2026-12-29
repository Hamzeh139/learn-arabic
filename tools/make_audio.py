#!/usr/bin/env python3
"""Turns the Arabic text in js/data.js into the small sound files in audio/.

The voice tool's own pronunciation rules get some words wrong, so this script works
out the sounds itself from the fully vowelled Arabic and hands those to the voice.

  node tools/list_clips.js > clips.json
  python tools/make_audio.py clips.json path/to/ar_JO-clartts-medium.onnx audio
Options: --show (print the sounds only), --only w/cat,p/hi, --shard 0/4
"""
import argparse, json, os, re, subprocess, sys, warnings

warnings.filterwarnings("ignore")

FATHA, DAMMA, KASRA, SUKUN, SHADDA = "\u064e", "\u064f", "\u0650", "\u0652", "\u0651"
FATHATAN, DAMMATAN, KASRATAN, DAGGER = "\u064b", "\u064c", "\u064d", "\u0670"
MARKS = {FATHA, DAMMA, KASRA, SUKUN, SHADDA, FATHATAN, DAMMATAN, KASRATAN, DAGGER}
VOWEL = {FATHA: "a", DAMMA: "u", KASRA: "i", FATHATAN: "a", DAMMATAN: "u", KASRATAN: "i"}
CONS = {
    "ب": "b", "ت": "t", "ث": "θ", "ج": "dʒ", "ح": "ħ", "خ": "χ", "د": "d", "ذ": "ð", "ر": "r",
    "ز": "z", "س": "s", "ش": "ʃ", "ص": "s̪", "ض": "dˤ", "ط": "t̪", "ظ": "ð", "ع": "ʕ", "غ": "ɣ",
    "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "و": "w", "ي": "j",
    "ء": "ʔ", "أ": "ʔ", "إ": "ʔ", "ؤ": "ʔ", "ئ": "ʔ",
}
EMPHATIC = set("صضطظ")
SUN = set("تثدذرزسشصضطظلن")
STOPS = {"b", "t", "d", "k", "q", "t̪", "dˤ", "dʒ", "ʔ"}
# Words whose spelling hides a long vowel
SPECIAL = {"هَذَا": "hˈaːðaː", "هَذِهِ": "hˈaːðihi", "اللّٰه": "ʔallˈaːh"}
ENDS = {"!": "!", "؟": "?", "،": ",", ".": "."}


def letters(word):
    out = []
    for ch in word:
        if ch in MARKS:
            out[-1][1].add(ch)
        else:
            out.append((ch, set()))
    return out


def word_sounds(word, last, first):
    """last: a pause follows this word, so its final short vowel is dropped."""
    if word in SPECIAL:
        return SPECIAL[word]
    ls = letters(word)
    seq, prefix, i = [], "", 0          # seq items: ["C", sound, doubled] or ["V", sound, long]
    if len(ls) > 2 and ls[0][0] == "ا" and not ls[0][1] and ls[1][0] == "ل":
        nxt = ls[2][0]
        if nxt in SUN:
            c = CONS[nxt]
            prefix, i = "ʔa" + c, 2
            ls[2][1].add(SHADDA)
        else:
            prefix, i = ("ʔal" if first else "al"), 2
    start = i
    while i < len(ls):
        ch, m = ls[i]
        end = i == len(ls) - 1
        v = next((VOWEL[x] for x in m if x in VOWEL), None)
        tan = "n" if m & {FATHATAN, DAMMATAN, KASRATAN} else ""
        prev = seq[-1] if seq else None
        if ch == "آ":
            if prev and prev[0] == "V" and prev[2]:
                prev[2] = True
            else:
                seq += [["C", "ʔ", False], ["V", "a", True]]
        elif ch in "اى" and i == start:
            seq += [["C", "ʔ", False], ["V", v or "a", False]]
        elif ch in "اى":
            if prev and prev[0] == "V" and prev[1] in ("a", "a."):
                prev[2] = True
        elif ch == "ة":
            if v and not last:
                seq += [["C", "t", False], ["V", v, False]] + ([["C", "n", False]] if tan else [])
            else:
                seq.append(["C", "h" if last else "t", False])
        elif ch in "وي" and v is None and prev and prev[0] == "V" and (not prev[2] or prev[1][0] == "iu"["و" == ch]):
            glide = "u" if ch == "و" else "i"
            if prev[1][0] == glide:                       # uu, ii (also a final doubled ii)
                prev[2] = True
            elif prev[1][0] == "a" and not prev[2]:       # aw, ay
                seq.append(["G", glide, False])
            else:
                seq.append(["C", CONS[ch], False])
        else:
            c = CONS[ch]
            seq.append(["C", c, SHADDA in m])
            if v:
                keep = not (last and end) or FATHATAN in m
                followed = i + 1 < len(ls) and ls[i + 1][0] == "ا" and tan
                if keep or (last and followed):
                    seq.append(["V", v + ("." if ch in EMPHATIC else ""), False])
                    if tan:
                        seq.append(["C", "n", False])
        i += 1
    return prefix + stress(seq)


def stress(seq):
    vs = [k for k, s in enumerate(seq) if s[0] == "V"]
    if not vs:
        return "".join(s[1] for s in seq)

    def tail(n):                                          # weight of what follows vowel n
        a = vs[n]
        b = vs[n + 1] if n + 1 < len(vs) else len(seq)
        return seq[a][2] or any(s[0] == "G" for s in seq[a + 1:b]), sum(1 + bool(s[2]) for s in seq[a + 1:b] if s[0] == "C")

    n = len(vs) - 1
    long, cons = tail(n)
    if n and not ((long and cons >= 1) or cons >= 2):
        long, cons = tail(n - 1)
        n = n - 1 if (long or cons >= 2 or n == 1) else n - 2
    out = ""
    for k, (kind, s, flag) in enumerate(seq):
        if kind == "V":
            out += ("ˈ" if k == vs[n] else "") + s + ("ː" if flag else "")
        elif kind == "G":
            out += s
        elif flag and k == len(seq) - 1:                  # doubled at the very end: said once
            out += s
        elif flag and s in "wj" and k and seq[k - 1][0] == "V":   # iyya, ayya, uwwa
            g = "u" if s == "w" else "i"
            out += "ː" if seq[k - 1][1][0] == g else g + "ː"
        elif flag:
            out += s + "ː" if s in STOPS else s + s
        else:
            out += s
    return out


def sounds(text):
    parts = re.findall(r"[^\s!؟،.]+|[!؟،.]", text)
    out, first = "", True
    for k, w in enumerate(parts):
        if w in ENDS:
            out += ENDS[w]
            first = True
            continue
        last = k + 1 == len(parts) or parts[k + 1] in ENDS
        out += (" " if out else "") + word_sounds(w, last, first)
        first = False
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("clips"); ap.add_argument("voice", nargs="?"); ap.add_argument("out", nargs="?")
    ap.add_argument("--show", action="store_true"); ap.add_argument("--only"); ap.add_argument("--shard", default="0/1")
    a = ap.parse_args()
    clips = json.load(open(a.clips, encoding="utf8"))
    if a.only:
        clips = {k: v for k, v in clips.items() if k in a.only.split(",")}
    if a.show:
        for k, t in clips.items():
            print(k, t, sounds(t), sep="\t")
        return
    import numpy as np
    import onnxruntime as ort
    from piper_tts import PiperVoice, SynthesisConfig
    voice = PiperVoice.load(a.voice)
    so = ort.SessionOptions()                             # one thread each, so several shards can run side by side
    so.intra_op_num_threads = so.inter_op_num_threads = 1
    voice.session = ort.InferenceSession(a.voice, so, providers=["CPUExecutionProvider"])
    sr = voice.config.sample_rate

    def take(ids, slow):
        cfg = SynthesisConfig(length_scale=slow, noise_scale=0.5, noise_w_scale=0.333)
        r = voice.phoneme_ids_to_audio(ids, cfg)
        x = np.asarray(r[0] if isinstance(r, tuple) else r, dtype=np.float32).flatten()
        loud = np.where(np.abs(x) > 0.02 * max(1e-6, np.abs(x).max()))[0]
        return x[max(0, loud[0] - int(.02 * sr)): loud[-1] + int(.06 * sr)]

    me, of = map(int, a.shard.split("/"))
    for k, text in sorted(clips.items())[me::of]:
        ph = sounds(text)
        one = " " not in ph
        ids = voice.phonemes_to_ids(list(ph if ph[-1] in "!?.," else ph + "."))
        # Alone, short words come out rushed. Slow down until the length suits a child who is learning.
        count = sum(c not in "ˈ. !?,ˤ\u032a" for c in ph) - ph.count("dʒ")
        goal = 0.24 + (0.075 if one else 0.06) * count
        for slow in (1.15, 1.35, 1.6, 1.9, 2.25, 2.6, 3.0):
            takes = sorted((take(ids, slow) for _ in range(5 if one else 3)), key=len)
            x = takes[len(takes) // 2]                    # middle length: neither rushed nor dragged
            if len(x) / sr >= goal:
                break
        else:                                             # still rushed: other endings coax out a fuller reading
            base = ph.rstrip("!?.,")
            for end in ("", "!", ",", "?", ";", ":"):
                for slow in (1.6, 2.2, 3.0):
                    t = sorted((take(voice.phonemes_to_ids(list(base + end)), slow) for _ in range(5)), key=len)[2]
                    if abs(len(t) / sr - goal) < abs(len(x) / sr - goal):
                        x = t
        body = x[np.abs(x) > 0.05 * np.abs(x).max()]
        x = x * (0.16 / max(1e-6, float(np.sqrt((body ** 2).mean()))))
        x = np.tanh(x * 1.1) / 1.1 * 0.95                 # soft limit so nothing crackles
        f = int(.012 * sr); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        path = os.path.join(a.out, k + ".mp3")
        os.makedirs(os.path.dirname(path), exist_ok=True)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
                        "-c:a", "libmp3lame", "-q:a", "5", path], input=x.astype("<f4").tobytes(), check=True)
        print(k, f"{len(x) / sr:.2f}", f"x{slow}", ph, sep="\t")


if __name__ == "__main__":
    main()
