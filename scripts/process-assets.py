"""Process all 13 custom storybook images into clean cutouts, icons, and backdrops."""
from collections import deque
from pathlib import Path
import shutil

import numpy as np
from PIL import Image, ImageDraw

SRC_DIR = Path(
    r"C:\Users\Nour Soft\.gemini\antigravity\brain\21e854d3-3824-4ca4-81f8-b9210519728b\.user_uploaded"
)
PROJECT_DIR = Path(__file__).resolve().parent.parent
IMG_OUT = PROJECT_DIR / "public" / "assets" / "img"
PUBLIC_DIR = PROJECT_DIR / "public"
IMG_OUT.mkdir(parents=True, exist_ok=True)

CUTOUTS = {
    "card-star.png": "media_1798209846050_2d56a2e9.jpg",
    "card-sun.png": "media_1798209846093_06d298c6.jpg",
    "card-car.png": "media_1798209846107_204585ce.jpg",
    "card-house.png": "media_1798209846114_3788df6c.jpg",
    "card-apple.png": "media_1798209846117_c9cb566a.jpg",
    "card-cat.png": "media_1798209846124_3762b44c.jpg",
    "mascot-happy.png": "media_1798210080617_7a7969d9.jpg",
    "mascot-thinking.png": "media_1798210080566_e0373c02.jpg",
    "boss-monster.png": "media_1798210080602_204a9184.jpg",
    "treasure-closed.png": "media_1798210080613_5849008c.jpg",
    "treasure-open.png": "media_1798210080547_29a448b7.jpg",
}

BG_DEMO_SRC = "media_1798210080559_c47e85f3.jpg"
APP_ICON_SRC = "media_1798210080598_b0cbe97c.jpg"


def remove_white_bg_edge_bfs(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    h, w, _ = arr.shape

    rgb = arr[:, :, :3].astype(np.int16)
    min_c = rgb.min(axis=2)
    max_c = rgb.max(axis=2)
    sat = max_c - min_c
    is_bg_candidate = (min_c >= 224) & (sat <= 28)

    bg_mask = np.zeros((h, w), dtype=bool)
    q = deque()

    # Seed from all 4 image borders
    for x in range(w):
        if is_bg_candidate[0, x] and not bg_mask[0, x]:
            bg_mask[0, x] = True
            q.append((0, x))
        if is_bg_candidate[h - 1, x] and not bg_mask[h - 1, x]:
            bg_mask[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_candidate[y, 0] and not bg_mask[y, 0]:
            bg_mask[y, 0] = True
            q.append((y, 0))
        if is_bg_candidate[y, w - 1] and not bg_mask[y, w - 1]:
            bg_mask[y, w - 1] = True
            q.append((y, w - 1))

    # 4-neighbor BFS flood-fill (protects interior whites!)
    while q:
        cy, cx = q.popleft()
        if cy > 0 and not bg_mask[cy - 1, cx] and is_bg_candidate[cy - 1, cx]:
            bg_mask[cy - 1, cx] = True
            q.append((cy - 1, cx))
        if cy + 1 < h and not bg_mask[cy + 1, cx] and is_bg_candidate[cy + 1, cx]:
            bg_mask[cy + 1, cx] = True
            q.append((cy + 1, cx))
        if cx > 0 and not bg_mask[cy, cx - 1] and is_bg_candidate[cy, cx - 1]:
            bg_mask[cy, cx - 1] = True
            q.append((cy, cx - 1))
        if cx + 1 < w and not bg_mask[cy, cx + 1] and is_bg_candidate[cy, cx + 1]:
            bg_mask[cy, cx + 1] = True
            q.append((cy, cx + 1))

    alpha = arr[:, :, 3].astype(np.float32)
    alpha[bg_mask] = 0.0

    # Soft edge decontamination on 2px ring adjacent to exterior bg_mask
    # Expand bg_mask twice to find ring1 and ring2
    def dilate4(mask: np.ndarray) -> np.ndarray:
        out = mask.copy()
        out[1:, :] |= mask[:-1, :]
        out[:-1, :] |= mask[1:, :]
        out[:, 1:] |= mask[:, :-1]
        out[:, :-1] |= mask[:, 1:]
        return out

    ring1 = dilate4(bg_mask) & (~bg_mask)
    ring2 = dilate4(ring1 | bg_mask) & (~bg_mask) & (~ring1)

    lum = (rgb[:, :, 0] * 0.299 + rgb[:, :, 1] * 0.587 + rgb[:, :, 2] * 0.114)
    # Pixels near white & low saturation on edge ring get ramped alpha to kill halo
    edge_soft_1 = ring1 & (min_c >= 175) & (sat <= 55)
    t1 = np.clip((235.0 - lum) / 60.0, 0.0, 1.0)
    alpha[edge_soft_1] = np.minimum(alpha[edge_soft_1], t1[edge_soft_1] * 255.0)

    # Also lightly soften very pale neutral pixels in ring2 (JPEG fringe)
    edge_soft_2 = ring2 & (min_c >= 205) & (sat <= 35)
    t2 = np.clip((242.0 - lum) / 40.0, 0.15, 1.0)
    alpha[edge_soft_2] = np.minimum(alpha[edge_soft_2], t2[edge_soft_2] * 255.0)

    arr[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)
    return Image.fromarray(arr, mode="RGBA")


def crop_and_center_512(rgba: Image.Image, target_size: int = 512, margin_ratio: float = 0.05) -> Image.Image:
    alpha = np.array(rgba.getchannel("A"))
    ys, xs = np.where(alpha > 12)
    if len(xs) == 0 or len(ys) == 0:
        raise ValueError("Empty cutout after background removal!")
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    cropped = rgba.crop((x0, y0, x1, y1))

    avail = int(round(target_size * (1.0 - 2.0 * margin_ratio)))
    cw, ch = cropped.size
    scale = min(avail / cw, avail / ch)
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))
    ox = (target_size - nw) // 2
    oy = (target_size - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def main():
    print("Processing 11 cutout PNGs...")
    contact_imgs = []

    for out_name, src_name in CUTOUTS.items():
        src_path = SRC_DIR / src_name
        out_path = IMG_OUT / out_name
        img = Image.open(src_path)
        cut = remove_white_bg_edge_bfs(img)
        final = crop_and_center_512(cut, 512, 0.05)
        final.save(out_path, optimize=True)

        arr = np.array(final)
        a = arr[:, :, 3]
        opaque_ratio = float((a > 128).mean())
        corners = [int(a[0, 0]), int(a[0, -1]), int(a[-1, 0]), int(a[-1, -1])]
        kb = out_path.stat().st_size / 1024
        print(f"  {out_name:22s} | {kb:6.1f} KB | opaque={opaque_ratio*100:5.1f}% | corners={corners}")
        contact_imgs.append((out_name, final))

    # Copy mascot-happy.png -> mascot-idle.png
    idle_path = IMG_OUT / "mascot-idle.png"
    shutil.copyfile(IMG_OUT / "mascot-happy.png", idle_path)
    print(f"  {'mascot-idle.png':22s} | copied from mascot-happy.png")

    # Build a dark/colored contact sheet to inspect cutouts visually for halos & intact whites
    cols, rows = 4, 3
    cell = 260
    sheet = Image.new("RGB", (cols * cell, rows * cell), (45, 78, 122))
    draw = ImageDraw.Draw(sheet)
    for idx, (name, im) in enumerate(contact_imgs):
        r, c = divmod(idx, cols)
        x0, y0 = c * cell, r * cell
        # Checker/solid colored half background to reveal halos & interior whites
        if idx % 2 == 0:
            draw.rectangle([x0, y0, x0 + cell, y0 + cell], fill=(42, 118, 168))
        else:
            draw.rectangle([x0, y0, x0 + cell, y0 + cell], fill=(54, 46, 84))
        thumb = im.resize((cell - 24, cell - 40), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (x0 + 12, y0 + 8), thumb)
        draw.text((x0 + 12, y0 + cell - 26), name, fill=(255, 253, 245))
    sheet_path = PROJECT_DIR.parent.parent / "brain" / "21e854d3-3824-4ca4-81f8-b9210519728b" / "scratch" / "cutouts_contact_sheet.png"
    sheet_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(sheet_path)
    print(f"Saved contact sheet: {sheet_path}")

    # Full-bleed bg-demo.jpg (max 900x1600 preserving aspect ratio)
    bg_img = Image.open(SRC_DIR / BG_DEMO_SRC).convert("RGB")
    bg_img.thumbnail((900, 1600), Image.Resampling.LANCZOS)
    bg_out = IMG_OUT / "bg-demo.jpg"
    bg_img.save(bg_out, "JPEG", quality=86, optimize=True)
    print(f"  {'bg-demo.jpg':22s} | {bg_out.stat().st_size/1024:6.1f} KB | size={bg_img.size}")

    # App icon outputs (512, 192, favicon 64)
    icon_img = Image.open(SRC_DIR / APP_ICON_SRC).convert("RGBA")
    for name, sz, dest in [
        ("app-icon-512.png", 512, IMG_OUT / "app-icon-512.png"),
        ("app-icon-192.png", 192, IMG_OUT / "app-icon-192.png"),
        ("favicon.png", 64, PUBLIC_DIR / "favicon.png"),
    ]:
        resized = icon_img.resize((sz, sz), Image.Resampling.LANCZOS)
        resized.save(dest, optimize=True)
        print(f"  {name:22s} | {dest.stat().st_size/1024:6.1f} KB | size={sz}x{sz}")


if __name__ == "__main__":
    main()
