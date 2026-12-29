"""Master studio promo audio (48kHz stereo, 35.80s, -14 LUFS, <= -1.5 dBFS TP)."""
import re
import subprocess
import tempfile
import wave
from pathlib import Path
import numpy as np

SR = 48000
DUR = 35.80
TOTAL = int(round(SR * DUR))

VO_PATH = Path(r"C:\Users\Nour Soft\.gemini\antigravity\brain\21e854d3-3824-4ca4-81f8-b9210519728b\.user_uploaded\uploaded_media_1798477910878.wav")
SFX_DIR = Path(r"C:\Users\Nour Soft\.gemini\antigravity\scratch\al-lamd-shorts\public\sfx")
OUT_WAV = Path(r"C:\Users\Nour Soft\.gemini\antigravity\scratch\al-lamd-shorts\public\kids-promo\promo_master.wav")
OUT_WAV.parent.mkdir(parents=True, exist_ok=True)


def decode_audio(path: Path, af: str = "", sr: int = SR, ch: int = 1) -> np.ndarray:
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(path)]
    if af:
        cmd += ["-af", af]
    cmd += ["-f", "f32le", "-acodec", "pcm_f32le", "-ar", str(sr), "-ac", str(ch), "-"]
    raw = subprocess.check_output(cmd)
    arr = np.frombuffer(raw, dtype=np.float32)
    return arr.reshape(-1, ch) if ch > 1 else arr


def place(buf: np.ndarray, clip: np.ndarray, start_s: float, gain_db: float = 0.0, pan: float = 0.0):
    """Place mono clip into stereo buf (N, 2) with gain (dB) and equal-power pan (-1..+1)."""
    if clip.ndim == 2:
        mono = clip.mean(axis=1)
    else:
        mono = clip
    pk = float(np.max(np.abs(mono))) if len(mono) else 0.0
    if pk < 1e-6:
        return
    g = 10.0 ** (gain_db / 20.0)
    normed = (mono / pk) * g  # normalize to target peak dBFS
    ang = (pan + 1.0) * (np.pi / 4.0)
    l_g, r_g = np.cos(ang), np.sin(ang)
    s0 = max(0, int(round(start_s * SR)))
    n = min(len(normed), buf.shape[0] - s0)
    if n <= 0:
        return
    buf[s0 : s0 + n, 0] += normed[:n] * l_g
    buf[s0 : s0 + n, 1] += normed[:n] * r_g


def synth_note(freq: float, dur: float, amp: float = 1.0, kind: str = "marimba") -> np.ndarray:
    n = int(round(SR * dur))
    t = np.arange(n, dtype=np.float32) / SR
    if kind == "marimba":
        sig = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t) * np.exp(-14 * t)
        env = (1.0 - np.exp(-260 * t)) * np.exp(-7.5 * t)
    elif kind == "bass":
        sig = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t)
        env = (1.0 - np.exp(-140 * t)) * np.exp(-4.2 * t)
    elif kind == "coin":
        f = freq * (1.0 + 0.35 * np.minimum(1.0, t / 0.04))
        sig = np.sin(2 * np.pi * f * t) + 0.28 * np.sin(4 * np.pi * f * t)
        env = (1.0 - np.exp(-500 * t)) * np.exp(-8.5 * t)
    elif kind == "laser":
        f = 1350.0 * np.exp(-11.0 * t) + 190.0
        phase = 2 * np.pi * np.cumsum(f) / SR
        sig = np.sin(phase) + 0.35 * np.sign(np.sin(phase)) * np.exp(-18 * t)
        env = (1.0 - np.exp(-600 * t)) * np.exp(-12.0 * t)
    elif kind == "pop":
        f = 220.0 + 480.0 * np.exp(-32.0 * t)
        phase = 2 * np.pi * np.cumsum(f) / SR
        sig = np.sin(phase)
        env = np.exp(-28.0 * t)
    elif kind == "shaker":
        rng = np.random.default_rng(int(freq) + 7)
        sig = rng.standard_normal(n).astype(np.float32)
        env = np.exp(-55.0 * t)
    else:
        sig = np.sin(2 * np.pi * freq * t)
        env = np.exp(-6.0 * t)
    return (sig * env * amp).astype(np.float32)


def build_music_bed() -> np.ndarray:
    bed = np.zeros((TOTAL, 2), dtype=np.float32)
    bpm = 116.0
    beat = 60.0 / bpm
    # C major pentatonic playful toybook melody
    C4, D4, E4, G4, A4 = 261.63, 293.66, 329.63, 392.00, 440.00
    C5, D5, E5, G5, A5 = 523.25, 587.33, 659.25, 783.99, 880.00
    F3, G3, C3, A3 = 174.61, 196.00, 130.81, 220.00

    melody = [C5, E5, G5, E5, A5, G5, E5, D5, C5, D5, E5, G5, E5, D5, C5, G4]
    basses = [C3, C3, A3, A3, F3, F3, G3, G3]

    step = 0
    t = 0.0
    while t < DUR - 0.15:
        freq = melody[step % len(melody)]
        pan = -0.25 if step % 2 == 0 else 0.25
        note = synth_note(freq, beat * 0.85, amp=0.55, kind="marimba")
        place(bed, note, t, gain_db=-19.0, pan=pan)

        # Light octave sparkle every 4th beat
        if step % 4 == 0:
            sp = synth_note(freq * 1.5 if step % 8 == 0 else freq * 2.0, beat * 0.6, amp=0.35, kind="marimba")
            place(bed, sp, t + beat * 0.5, gain_db=-26.0, pan=-pan)

        # Warm bass on every 2nd beat
        if step % 2 == 0:
            bf = basses[(step // 2) % len(basses)]
            bn = synth_note(bf, beat * 1.4, amp=0.7, kind="bass")
            place(bed, bn, t, gain_db=-20.0, pan=0.0)

        # Soft shaker on off-beats
        if step % 2 == 1:
            sh = synth_note(step, 0.06, amp=0.4, kind="shaker")
            place(bed, sh, t, gain_db=-29.0, pan=0.18 if (step // 2) % 2 == 0 else -0.18)

        t += beat * 0.5
        step += 1

    # Smooth fade in & out
    fi = int(SR * 0.12)
    fo = int(SR * 0.70)
    bed[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)[:, None]
    bed[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)[:, None]
    return bed


def write_wav(path: Path, stereo: np.ndarray):
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    # 1. Clean voiceover + 0.15s lead-in
    vo_raw = decode_audio(VO_PATH, af="highpass=f=90,lowpass=f=13000,afftdn=nf=-26", sr=SR, ch=1)
    vo_buf = np.zeros((TOTAL, 2), dtype=np.float32)
    lead = int(round(SR * 0.15))
    n_vo = min(len(vo_raw), TOTAL - lead)
    vo_buf[lead : lead + n_vo, 0] = vo_raw[:n_vo]
    vo_buf[lead : lead + n_vo, 1] = vo_raw[:n_vo]
    # Normalize VO peak gently to -2.5 dBFS before summing
    vo_pk = float(np.max(np.abs(vo_buf)))
    if vo_pk > 1e-5:
        vo_buf *= (10.0 ** (-2.5 / 20.0)) / vo_pk

    # 2. Compute smooth voice ducking envelope for music bed
    win = int(SR * 0.04)
    vo_mono = vo_buf[:, 0]
    padded = np.pad(vo_mono, (0, (win - len(vo_mono) % win) % win))
    rms = np.sqrt(np.mean(padded.reshape(-1, win) ** 2, axis=1))
    duck_blk = np.where(rms > 0.015, 10.0 ** (-6.5 / 20.0), 1.0).astype(np.float32)
    # Smooth envelope with simple moving average
    k = 8
    duck_blk = np.convolve(np.pad(duck_blk, (k // 2, k - 1 - k // 2), mode="edge"), np.ones(k) / k, mode="valid")
    duck = np.repeat(duck_blk, win)[:TOTAL]

    bed = build_music_bed() * duck[:, None]

    # 3. Tactile SFX layer
    sfx = np.zeros((TOTAL, 2), dtype=np.float32)
    def load_sfx(name: str):
        p = SFX_DIR / name
        return decode_audio(p, sr=SR, ch=1) if p.exists() else None

    w1 = load_sfx("whoosh_01.wav")
    w2 = load_sfx("whoosh_02.wav")
    w3 = load_sfx("whoosh_03.wav")
    chime = load_sfx("chime_lock.wav")
    shutter = load_sfx("shutter_01.wav")

    laser = synth_note(1000, 0.22, 1.0, "laser")
    pop = synth_note(300, 0.14, 1.0, "pop")
    c_e = synth_note(659.25, 0.25, 1.0, "coin")
    c_g = synth_note(783.99, 0.25, 1.0, "coin")
    c_c = synth_note(1046.5, 0.38, 1.0, "coin")

    # Scene 1: Banduq flip to happy (1.75s)
    if w1 is not None: place(sfx, w1, 1.60, -16.0, -0.1)
    place(sfx, pop, 1.72, -13.0, 0.0)
    place(sfx, c_g, 1.78, -16.0, 0.15)

    # Scene 2: Balloons transition (4.85s) + hit balloon 5 (9.80s)
    if w2 is not None: place(sfx, w2, 4.70, -15.0, 0.1)
    place(sfx, laser, 9.65, -13.5, 0.0)
    place(sfx, pop, 9.80, -11.5, 0.0)
    if chime is not None: place(sfx, chime, 9.85, -15.0, 0.15)
    place(sfx, c_c, 9.96, -15.5, -0.15)

    # Scene 3: Boss enter (11.80s) + 3 hits (15.40, 16.05, 16.70) + treasure open (17.85s)
    if w3 is not None: place(sfx, w3, 11.68, -14.5, 0.0)
    for t_hit, pan in [(15.40, -0.2), (16.05, 0.2), (16.70, 0.0)]:
        place(sfx, laser, t_hit - 0.10, -12.5, pan)
        place(sfx, pop, t_hit, -11.5, pan)
    place(sfx, c_e, 17.75, -14.0, -0.2)
    place(sfx, c_g, 17.87, -14.0, 0.0)
    place(sfx, c_c, 17.99, -13.0, 0.2)
    if chime is not None: place(sfx, chime, 18.02, -15.5, 0.0)

    # Scene 4: 2-Player Duel (19.27s) + hit (22.20s)
    if w1 is not None: place(sfx, w1, 19.15, -15.0, 0.0)
    place(sfx, laser, 22.10, -13.5, -0.15)
    place(sfx, pop, 22.22, -12.0, 0.15)
    place(sfx, c_g, 22.30, -15.5, 0.0)

    # Scene 5: Quest (25.20s) + Podium (27.07s) + Cert (29.11s)
    place(sfx, c_e, 25.35, -15.0, -0.1)
    place(sfx, c_g, 25.47, -14.5, 0.1)
    if chime is not None: place(sfx, chime, 27.07, -14.5, 0.0)
    place(sfx, c_c, 27.20, -14.0, 0.1)
    if shutter is not None: place(sfx, shutter, 29.11, -13.5, 0.0)

    # Scene 6: CTA finale (31.40s) + comment chime (33.75s)
    if w2 is not None: place(sfx, w2, 31.30, -15.0, 0.0)
    place(sfx, c_e, 33.75, -14.5, -0.15)
    place(sfx, c_g, 33.88, -14.5, 0.0)
    place(sfx, c_c, 34.01, -13.5, 0.15)

    # Sum mix
    mix = vo_buf + bed + sfx
    # Soft pre-clip guard
    pk = float(np.max(np.abs(mix)))
    if pk > 0.95:
        mix *= 0.95 / pk

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        write_wav(tmp_path, mix)
        # 2-pass loudnorm to -14.0 LUFS, TP <= -1.5 dBFS, final limiter at -2.0 dBFS (0.79)
        p1 = subprocess.run(
            ["ffmpeg", "-hide_banner", "-i", str(tmp_path), "-af", "loudnorm=I=-14:TP=-1.8:LRA=9:print_format=summary", "-f", "null", "-"],
            capture_output=True, text=True, check=True,
        )
        m_i = re.search(r"Input Integrated:\s+([-\d.]+)", p1.stderr)
        m_tp = re.search(r"Input True Peak:\s+([-\d.]+)", p1.stderr)
        m_lra = re.search(r"Input LRA:\s+([-\d.]+)", p1.stderr)
        m_th = re.search(r"Input Threshold:\s+([-\d.]+)", p1.stderr)
        m_off = re.search(r"Target Offset:\s+([-\d.]+)", p1.stderr)
        if all([m_i, m_tp, m_lra, m_th, m_off]):
            ln = (
                f"loudnorm=I=-14:TP=-1.8:LRA=9:"
                f"measured_I={m_i.group(1)}:measured_TP={m_tp.group(1)}:"
                f"measured_LRA={m_lra.group(1)}:measured_thresh={m_th.group(1)}:"
                f"offset={m_off.group(1)}:linear=true,alimiter=limit=0.79:level=disabled:attack=5:release=50"
            )
        else:
            ln = "loudnorm=I=-14:TP=-1.8:LRA=9,alimiter=limit=0.79:level=disabled:attack=5:release=50"

        subprocess.run(
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(tmp_path), "-af", ln, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(OUT_WAV)],
            check=True,
        )
    finally:
        tmp_path.unlink(missing_ok=True)

    # Verify loudness
    chk = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(OUT_WAV), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    i_line = [ln.strip() for ln in chk.stderr.splitlines() if ln.strip().startswith("I:") or "Peak:" in ln]
    print(f"MASTERED: {OUT_WAV} ({OUT_WAV.stat().st_size/1024:.1f} KB)")
    for ln in i_line[-3:]:
        print(" ", ln)


if __name__ == "__main__":
    main()
