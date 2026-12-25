"""Slice & normalize the custom warm Egyptian voice WAV into public/audio/eg/*.mp3 + manifest.json."""
import hashlib
import json
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

WAV_PATH = Path(
    r"C:\Users\Nour Soft\.gemini\antigravity\brain\21e854d3-3824-4ca4-81f8-b9210519728b\.user_uploaded\uploaded_media_1798210276060.wav"
)
PROJECT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = PROJECT_DIR / "public" / "audio" / "eg"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def key_for_text(text: str) -> str:
    return "p_" + hashlib.sha1(text.encode("utf-8")).hexdigest()[:12]


def load_wav(path: Path):
    with wave.open(str(path), "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        nf = w.getnframes()
        raw = np.frombuffer(w.readframes(nf), dtype=np.int16).astype(np.float32) / 32768.0
        if ch > 1:
            raw = raw.reshape(-1, ch).mean(axis=1)
    return sr, raw


def trim_silence(samples: np.ndarray, sr: int, thresh_db: float = -42.0, pad_ms: float = 35.0):
    win = max(1, int(sr * 0.01))
    n = len(samples) // win
    if n < 2:
        return samples
    rms = np.sqrt(np.mean(samples[: n * win].reshape(-1, win) ** 2, axis=1))
    db = 20.0 * np.log10(np.maximum(rms, 1e-6))
    active = np.where(db > thresh_db)[0]
    if len(active) == 0:
        return samples
    pad = int(sr * pad_ms / 1000.0)
    s = max(0, active[0] * win - pad)
    e = min(len(samples), (active[-1] + 1) * win + pad)
    return samples[s:e]


def apply_fade(samples: np.ndarray, sr: int, fade_ms: float = 15.0):
    out = samples.copy()
    n = min(int(sr * fade_ms / 1000.0), len(out) // 4)
    if n > 1:
        ramp = np.linspace(0.0, 1.0, n, dtype=np.float32)
        out[:n] *= ramp
        out[-n:] *= ramp[::-1]
    return out


def encode_mp3(samples: np.ndarray, sr: int, out_path: Path):
    pcm16 = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        with wave.open(str(tmp_path), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes(pcm16.tobytes())
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(tmp_path),
                "-af", "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:st=0:d=0.015",
                "-codec:a", "libmp3lame", "-b:a", "96k", "-ar", "24000", "-ac", "1",
                str(out_path),
            ],
            check=True,
        )
    finally:
        tmp_path.unlink(missing_ok=True)


def get_slice(raw: np.ndarray, sr: int, s: float, e: float, do_trim: bool = True) -> np.ndarray:
    s0 = max(0, int(round(s * sr)))
    s1 = min(len(raw), int(round(e * sr)))
    seg = raw[s0:s1].copy()
    if do_trim:
        seg = trim_silence(seg, sr, thresh_db=-42.0, pad_ms=35.0)
    return apply_fade(seg, sr, fade_ms=15.0)


def main():
    sr, raw = load_wav(WAV_PATH)
    print(f"Loaded {WAV_PATH.name}: {sr}Hz, {len(raw)/sr:.2f}s")

    # Verified silence-bounded slices (headers & spoken numbers 5..24 excluded)
    PHRASE_SLICES = {
        # 3 Brand-new Welcome / Boss / Treasure phrases
        "أهلًا يا بطل في مغامرة الكاميرا الذكية! اختار صفك ويلا نلعب!": (7.30, 12.48),
        "يا خبر! وحش الأرقام ظهر! اضربه بالإجابة الصح!": (17.56, 21.18),
        "برافو! فتحت صندوق الكنز وكسبت عملات دهبية!": (21.55, 25.52),

        # Counting prompt
        "عدّ الأشكال اللي قدامك، واصطاد البالونة اللي عليها الرقم الصح!": (12.93, 17.16),

        # Praise (numbered items 5..10 — numbers stripped!)
        "برافو يا بطل!": (29.66, 30.72),                  # after "خمسة" valley 29.65s
        "شاطر جدًا!": (32.02, 33.00),                     # after "ستة" (31.17-31.68)
        "هايل يا نجم!": (34.20, 35.30),                   # after "سبعة" (33.46-33.93)
        "ممتاز! إجابة صح!": (36.57, 38.40),               # after "تمانية" (35.79-36.29)
        "الله عليك! كمل كده!": (39.54, 41.48),            # after "تسعة" (38.87-39.23)
        "برافو يا بطل! كسبت 3 عملات!": (42.76, 45.25),    # after "عشرة" (41.96-42.49)

        # Retry & timeout (numbered items 11..15 — numbers stripped!)
        "قريب أوي! جرب تاني": (49.09, 50.92),             # after "حداشر"
        "حاول مرة كمان يا بطل!": (52.25, 53.75),          # after "اتناشر"
        "فكر شوية وشوف التلميح": (54.92, 57.30),          # after "تلتاشر" valley 54.91s
        "حاول تاني!": (58.76, 59.68),                     # after "أربعتاشر"
        "الوقت خلص، بص على التلميح وجرب تجاوب!": (61.22, 64.36),  # after "خمستاشر"

        # Victory cheers (numbered items 16..18 — numbers stripped!)
        "برافو يا بطل! خلصت المرحلة وكسبت تلات نجوم!": (67.52, 71.50),  # after "ستاشر" valley 67.50s
        "برافو يا بطل! خلصت المرحلة وكسبت نجمتين!": (72.91, 76.42),     # after "سبعتاشر" valley 72.90s
        "برافو يا بطل! خلصت المرحلة وكسبت نجمة!": (77.81, 80.94),       # after "تمنتاشر" valley 77.80s

        # Duel Arena (numbered items 19..24 — numbers stripped!)
        "أهلًا بيكم في ساحة التحدي! مين أسرع بطل؟": (85.62, 88.78),
        "ضربة جامدة! كسرت درع المنافس!": (90.19, 92.85),
        "خلي بالك! المنافس ضرب درعك!": (94.47, 96.80),
        "تجميد! جمّدت المنافس تلات ثواني!": (98.60, 101.66),
        "اللاعب الأول هو البطل! ألف مبروك!": (102.91, 106.00),          # after "23" valley 102.90s
        "اللاعب التاني هو البطل! ألف مبروك!": (107.86, 110.56),         # after "24" valley 107.85s

        # Grade 1 Shapes (islands 098..103)
        "دَوَّر بالكاميرا واصطاد الكرة الحمرا!": (169.21, 171.66),
        "دَوَّر بالكاميرا واصطاد المكعب الأزرق!": (172.02, 174.44),
        "دَوَّر بالكاميرا واصطاد الهرم الأصفر!": (174.93, 177.42),
        "دَوَّر بالكاميرا واصطاد الأسطوانة الخضرا!": (177.83, 180.42),
        "دَوَّر بالكاميرا واصطاد النجمة الدهبية!": (180.79, 183.31),
        "دَوَّر بالكاميرا واصطاد المخروط البنفسجي!": (183.65, 186.28),

        # Grade 1 Arabic (islands 106..115)
        "كلمة أسد بتبدأ بحرف إيه؟": (189.77, 191.72),
        "كلمة بطة بتبدأ بحرف إيه؟": (192.07, 194.08),
        "كلمة تفاحة بتبدأ بحرف إيه؟": (194.40, 196.54),
        "كلمة جمل بتبدأ بحرف إيه؟": (196.80, 198.85),
        "كلمة سمكة بتبدأ بحرف إيه؟": (199.12, 201.16),
        "كلمة شمس بتبدأ بحرف إيه؟": (201.40, 203.35),
        "كلمة قمر بتبدأ بحرف إيه؟": (203.62, 205.63),
        "كلمة موزة بتبدأ بحرف إيه؟": (205.89, 208.05),
        "كلمة نجمة بتبدأ بحرف إيه؟": (208.17, 210.05),
        "كلمة وردة بتبدأ بحرف إيه؟": (210.41, 212.34),

        # Flashcard facts (islands 117..133)
        "تفاحة! التفاح غني بالفيتامينات والألياف وبيساعد الجسم يفضل نشيط وصحي كل يوم!": (215.39, 222.55),
        "قطة! القطة حيوان أليف ذكي، تقدر تسمع أصوات خفيفة جدًا وتنام ساعات طويلة عشان تستريح.": (223.27, 231.18),
        "شمس! الشمس نجم ضخم بيِدّي الأرض الضوء والدفء ويساعد النباتات تكبر وتطلع الأكسجين.": (231.73, 239.48),
        "عربية! العربية وسيلة مواصلات لها 4 عجلات، ودايمًا لازم نربط حزام الأمان وإحنا راكبينها!": (240.16, 247.62),
        "بيت! البيت هو المكان الدافئ اللي بيجمع العيلة ويحمينا من الحر والبرد والمطر.": (248.22, 254.75),
        "نجمة! النجوم بتلمع في السماء بالليل لأنها كرات ضخمة من الغاز الساخن المضيء بعيد جدًا عننا.": (255.44, 263.14),

        # Grade 3 Science (islands 136..144)
        "إيه هو أقرب كوكب للشمس؟": (267.30, 269.16),
        "أي كوكب بنسميه الكوكب الأحمر؟": (269.75, 271.94),
        "إيه هو المصدر الرئيسي للضوء على الأرض؟": (272.59, 274.98),
        "النبات بيصنع أكله في أي جزء؟": (275.60, 277.53),
        "لما المية تتجمد بتتحول لحالة إيه؟": (278.25, 281.10),
        "إيه العضو اللي بيضخ الدم في الجسم كله؟": (281.71, 284.18),
        "أي حيوان بيتنفس تحت المية بالخياشيم؟": (284.77, 287.55),
        "الأسبوع فيه كام يوم؟": (288.15, 289.54),

        # Grade 1 English (islands 147..156 — exact manifest keys matching grade1.js spokenAr!)
        "فين التفاحة بالإنجليزي؟ Apple": (294.02, 295.95),
        "فين القطة بالإنجليزي؟ Cat": (296.69, 298.32),
        "فين الشمس بالإنجليزي؟ Sun": (299.06, 300.83),
        "فين الكلب بالإنجليزي؟ Dog": (301.47, 303.19),
        "فين السمكة بالإنجليزي؟ Fish": (303.98, 305.65),
        "فين العربية بالإنجليزي؟ Car": (306.30, 308.19),
        "فين النجمة بالإنجليزي؟ Star": (308.94, 310.52),
        "فين الكتاب بالإنجليزي؟ Book": (311.19, 312.97),
        "فين الموزة بالإنجليزي؟ Banana": (313.70, 315.27),
        "فين البيت بالإنجليزي؟ House": (315.91, 317.45),

        # Grade 2 English first full phrase (island 157)
        "يعني إيه أسد بالإنجليزي؟": (318.02, 319.78),
    }

    # Dynamic math tokens (islands 065..069, 071..091)
    MATH_SLICES = {
        "plus": (127.17, 127.89),
        "minus": (128.32, 129.10),
        "times": (129.50, 130.00),
        "divide": (130.38, 130.92),
        "eq_q": (131.28, 132.40),
        "n0": (134.24, 134.92),
        "n1": (135.24, 135.88),
        "n2": (136.32, 137.04),
        "n3": (137.39, 138.05),
        "n4": (138.43, 139.08),
        "n5": (139.43, 140.09),
        "n6": (140.43, 141.09),
        "n7": (141.42, 142.09),
        "n8": (142.42, 143.06),
        "n9": (143.43, 143.96),
        "n10": (144.30, 144.94),
        "n11": (145.29, 146.04),
        "n12": (146.44, 147.17),
        "n13": (147.58, 148.46),
        "n14": (148.80, 149.73),
        "n15": (150.08, 151.08),
        "n16": (151.42, 152.29),
        "n17": (152.64, 153.57),
        "n18": (153.97, 154.88),
        "n19": (155.27, 156.15),
        "n20": (156.52, 157.23),
    }

    # Spliced Grade 2 & 3 English word prompts:
    # "يعني إيه" (318.08..318.60) + 45ms gap + <word> + 45ms gap + "بالإنجليزي؟" (295.02..295.92)
    EN_WORDS = [
        ("يعني إيه عصفور بالإنجليزي؟", (320.56, 321.41)),
        ("يعني إيه شجرة بالإنجليزي؟", (322.19, 322.84)),
        ("يعني إيه اللون الأحمر بالإنجليزي؟", (323.57, 324.59)),
        ("يعني إيه اللون الأزرق بالإنجليزي؟", (325.36, 326.32)),
        ("يعني إيه اللون الأخضر بالإنجليزي؟", (327.15, 328.14)),
        ("يعني إيه قلم بالإنجليزي؟", (328.86, 329.34)),
        ("يعني إيه شنطة بالإنجليزي؟", (330.09, 330.71)),
        ("يعني إيه لبن بالإنجليزي؟", (331.44, 332.00)),
        ("يعني إيه كرة بالإنجليزي؟", (332.82, 333.20)),
        ("يعني إيه كبير بالإنجليزي؟", (333.95, 334.63)),
        ("يعني إيه صغير بالإنجليزي؟", (335.26, 335.96)),
        ("يعني إيه سخن بالإنجليزي؟", (336.62, 337.08)),
        ("يعني إيه بارد بالإنجليزي؟", (337.87, 338.41)),
        ("يعني إيه سريع بالإنجليزي؟", (339.10, 339.83)),
        ("يعني إيه بطيء بالإنجليزي؟", (340.44, 341.04)),
        ("يعني إيه سعيد بالإنجليزي؟", (341.78, 342.44)),
        ("يعني إيه الليل بالإنجليزي؟", (343.20, 343.87)),
    ]

    prefix_clip = get_slice(raw, sr, 318.06, 318.61, do_trim=True)
    # Grab full "بـالإنجليزي" including initial /b/ consonant cleanly from 295.02..295.92
    # Wait: in 156_en_house "البيت بالانجليزي", "بـ" starts right after "ت" silence!
    # Check 294.96..295.90 vs 316.58..317.42 — use 316.56..317.42 where 316.50-316.56 dipped to -20dB!
    suffix_clip = get_slice(raw, sr, 316.56, 317.42, do_trim=True)
    gap = np.zeros(int(sr * 0.045), dtype=np.float32)

    manifest = {"voice": "custom-eg-human", "phrases": {}, "math": {}}

    # Encode direct phrases
    print(f"Encoding {len(PHRASE_SLICES)} direct phrases...")
    for phrase, (s, e) in PHRASE_SLICES.items():
        fname = f"{key_for_text(phrase)}.mp3"
        out_path = OUT_DIR / fname
        seg = get_slice(raw, sr, s, e, do_trim=True)
        encode_mp3(seg, sr, out_path)
        manifest["phrases"][phrase] = f"./audio/eg/{fname}"

    # Encode spliced Grade 2 & 3 English phrases
    print(f"Encoding {len(EN_WORDS)} spliced English phrases...")
    for phrase, (s, e) in EN_WORDS:
        fname = f"{key_for_text(phrase)}.mp3"
        out_path = OUT_DIR / fname
        word_clip = get_slice(raw, sr, s, e, do_trim=True)
        combined = np.concatenate([prefix_clip, gap, word_clip, gap, suffix_clip])
        encode_mp3(combined, sr, out_path)
        manifest["phrases"][phrase] = f"./audio/eg/{fname}"

    # Encode math tokens
    print(f"Encoding {len(MATH_SLICES)} math tokens...")
    for token, (s, e) in MATH_SLICES.items():
        fname = f"math_{token}.mp3"
        out_path = OUT_DIR / fname
        seg = get_slice(raw, sr, s, e, do_trim=True)
        encode_mp3(seg, sr, out_path)
        manifest["math"][token] = f"./audio/eg/{fname}"

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    # Verify every file exists, size > 2KB, duration 0.2s..15s
    bad = []
    all_items = list(manifest["phrases"].items()) + list(manifest["math"].items())
    for k, rel in all_items:
        p = PROJECT_DIR / "public" / rel.lstrip("./").replace("/", "\\")
        if not p.exists():
            bad.append((k, rel, "MISSING"))
            continue
        sz = p.stat().st_size
        if sz < 2048:
            bad.append((k, rel, f"SMALL:{sz}B"))
            continue
        dur_out = subprocess.check_output([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(p)
        ]).decode().strip()
        dur = float(dur_out) if dur_out else 0.0
        if not (0.2 <= dur <= 15.0):
            bad.append((k, rel, f"DUR:{dur:.2f}s"))

    total_mb = sum(f.stat().st_size for f in OUT_DIR.glob("*.mp3")) / (1024 * 1024)
    print(f"DONE: {len(manifest['phrases'])} phrases + {len(manifest['math'])} math = {len(all_items)} clips ({total_mb:.2f} MB)")
    if bad:
        print("ISSUES FOUND:")
        for b in bad:
            print(" ", b)
    else:
        print("ALL CLIPS PASSED size (>2KB) and duration (0.2-15s) checks!")


if __name__ == "__main__":
    main()
