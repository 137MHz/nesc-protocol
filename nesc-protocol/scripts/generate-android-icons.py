#!/usr/bin/env python3
"""
Genera icone PWA e Android Adaptive Icons (Google Pixel / One UI / MIUI / ecc.)
rimuovendo completamente gli angoli bianchi dal logo sorgente (logo-source.webp).
"""
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw

BG_RGB = (12, 12, 24)  # #0c0c18 obsidian matching the mandala backdrop
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "www" / "icons" / "logo-source.webp"
WWW_ICONS = ROOT / "www" / "icons"
RES = ROOT / "android" / "app" / "src" / "main" / "res"

LEGACY_SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

ADAPTIVE_FG_SIZES = {
    "mipmap-mdpi": 108,
    "mipmap-hdpi": 162,
    "mipmap-xhdpi": 216,
    "mipmap-xxhdpi": 324,
    "mipmap-xxxhdpi": 432,
}


def remove_white_corners(img: Image.Image, threshold: int = 215) -> Image.Image:
    """Flood-fill dai 4 angoli per rimuovere ogni pixel bianco/chiaro esterno."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    def is_light(r, g, b, a):
        if a < 10:
            return True
        return r >= threshold and g >= threshold and b >= threshold

    visited = set()
    q = deque()
    for sx, sy in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if is_light(*px[sx, sy]):
            q.append((sx, sy))
            visited.add((sx, sy))

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in visited:
                if is_light(*px[nx, ny]):
                    visited.add((nx, ny))
                    q.append((nx, ny))

    # Anti-alias morbido sui bordi appena tagliati: sfuma il pixel di contorno sul fondo scuro
    # Ricomponi su sfondo solido #0c0c18 per avere un'immagine pulita senza aloni bianchi
    bg = Image.new("RGBA", (w, h), (*BG_RGB, 255))
    bg.alpha_composite(rgba)
    return bg.convert("RGB")


def make_full_bleed(clean_rgb: Image.Image, size: int) -> Image.Image:
    """Icona quadrata piena (zero angoli bianchi)."""
    return clean_rgb.resize((size, size), Image.Resampling.LANCZOS)


def make_round_icon(clean_rgb: Image.Image, size: int) -> Image.Image:
    """Icona circolare trasparente per launcher legacy rotondi."""
    base = make_full_bleed(clean_rgb, size).convert("RGBA")
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size - 1, size - 1), fill=255)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(base, (0, 0), mask)
    return out


def make_adaptive_foreground(clean_rgb: Image.Image, size: int) -> Image.Image:
    """
    Scala il mandala dentro la safe zone Android (72% del canvas 108dp)
    così sui Google Pixel (taglio circolare) scritte e cerchio d'oro non vengono mai tagliati.
    """
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    inner = int(round(size * 0.72))
    # Ritaglia una maschera circolare pulita sul logo senza spigoli
    scaled = clean_rgb.resize((inner, inner), Image.Resampling.LANCZOS).convert("RGBA")
    mask = Image.new("L", (inner, inner), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((2, 2, inner - 3, inner - 3), fill=255)
    offset = (size - inner) // 2
    canvas.paste(scaled, (offset, offset), mask)
    return canvas


def main():
    if not SRC.exists():
        raise FileNotFoundError(f"Logo sorgente non trovato: {SRC}")

    raw = Image.open(SRC)
    clean_rgb = remove_white_corners(raw)

    # 1. Icone Web / PWA
    WWW_ICONS.mkdir(parents=True, exist_ok=True)
    make_full_bleed(clean_rgb, 192).save(WWW_ICONS / "icon-192.png", "PNG")
    make_full_bleed(clean_rgb, 512).save(WWW_ICONS / "icon-512.png", "PNG")
    print("Icone PWA generate in www/icons/icon-192.png e icon-512.png")

    # 2. Icone Android Capacitor (se cartella android/ esiste)
    if not RES.exists():
        print("Cartella android/app/src/main/res non trovata: salto icone Android.")
        return

    for folder, px_size in LEGACY_SIZES.items():
        d = RES / folder
        d.mkdir(parents=True, exist_ok=True)
        make_full_bleed(clean_rgb, px_size).save(d / "ic_launcher.png", "PNG")
        make_round_icon(clean_rgb, px_size).save(d / "ic_launcher_round.png", "PNG")

    for folder, px_size in ADAPTIVE_FG_SIZES.items():
        d = RES / folder
        d.mkdir(parents=True, exist_ok=True)
        make_adaptive_foreground(clean_rgb, px_size).save(d / "ic_launcher_foreground.png", "PNG")

    # 3. Sfondo Adaptive Icon (#0c0c18) + XML v26 (Pixel / Android 8–16)
    values_dir = RES / "values"
    values_dir.mkdir(parents=True, exist_ok=True)
    (values_dir / "ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<resources>\n'
        '    <color name="ic_launcher_background">#0c0c18</color>\n'
        '</resources>\n',
        encoding="utf-8",
    )

    anydpi_dir = RES / "mipmap-anydpi-v26"
    anydpi_dir.mkdir(parents=True, exist_ok=True)
    adaptive_xml = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        '    <background android:drawable="@color/ic_launcher_background" />\n'
        '    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n'
        '    <monochrome android:drawable="@mipmap/ic_launcher_foreground" />\n'
        '</adaptive-icon>\n'
    )
    (anydpi_dir / "ic_launcher.xml").write_text(adaptive_xml, encoding="utf-8")
    (anydpi_dir / "ic_launcher_round.xml").write_text(adaptive_xml, encoding="utf-8")
    print("Android Adaptive Icons (Google Pixel compatible, zero bianco) installate in android/app/src/main/res/!")


if __name__ == "__main__":
    main()
