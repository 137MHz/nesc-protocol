#!/usr/bin/env python3
"""
Genera icone PWA e Android Adaptive Icons compatibili con Google Pixel
(Android 8-17, incluse icone adattive e monochrome Material You)
partendo da www/icons/icon-source.png.
"""
from pathlib import Path
from PIL import Image, ImageDraw

BG_RGB = (31, 26, 49)  # #1f1a31 viola scuro dell'icona NESC
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "www" / "icons" / "icon-source.png"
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


def prepare_clean_square(img: Image.Image) -> Image.Image:
    """Composita l'icona sorgente su sfondo pieno #1f1a31 eliminando angoli trasparenti."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    bg = Image.new("RGBA", (w, h), (*BG_RGB, 255))
    bg.alpha_composite(rgba)
    return bg.convert("RGB")


def make_full_bleed(clean_rgb: Image.Image, size: int) -> Image.Image:
    return clean_rgb.resize((size, size), Image.Resampling.LANCZOS)


def make_round_icon(clean_rgb: Image.Image, size: int) -> Image.Image:
    base = make_full_bleed(clean_rgb, size).convert("RGBA")
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size - 1, size - 1), fill=255)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(base, (0, 0), mask)
    return out


def make_adaptive_foreground(clean_rgb: Image.Image, size: int) -> Image.Image:
    """
    Scala il simbolo centrale dentro la safe zone Google Pixel (68% del canvas 108dp)
    così il cerchio viola e il triangolo interno non vengono mai tagliati dalla maschera Pixel.
    """
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    inner = int(round(size * 0.68))
    scaled = clean_rgb.resize((inner, inner), Image.Resampling.LANCZOS).convert("RGBA")
    mask = Image.new("L", (inner, inner), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((2, 2, inner - 3, inner - 3), fill=255)
    offset = (size - inner) // 2
    canvas.paste(scaled, (offset, offset), mask)
    return canvas


def make_monochrome_foreground(clean_rgb: Image.Image, size: int) -> Image.Image:
    """Genera layer monocromatico per icone a tema Material You su Google Pixel."""
    fg = make_adaptive_foreground(clean_rgb, size)
    w, h = fg.size
    px = fg.load()
    mono = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    mpx = mono.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 20:
                continue
            lum = int(0.299 * r + 0.587 * g + 0.114 * b)
            if lum > 58:
                alpha = min(255, int((lum - 58) * 1.45))
                mpx[x, y] = (255, 255, 255, alpha)
    return mono


def main():
    if not SRC.exists():
        raise FileNotFoundError(f"Icona sorgente non trovata: {SRC}")

    raw = Image.open(SRC)
    clean_rgb = prepare_clean_square(raw)

    WWW_ICONS.mkdir(parents=True, exist_ok=True)
    make_full_bleed(clean_rgb, 192).save(WWW_ICONS / "icon-192.png", "PNG")
    make_full_bleed(clean_rgb, 512).save(WWW_ICONS / "icon-512.png", "PNG")
    print("Icone PWA generate in www/icons/icon-192.png e icon-512.png")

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
        make_monochrome_foreground(clean_rgb, px_size).save(d / "ic_launcher_monochrome.png", "PNG")

    values_dir = RES / "values"
    values_dir.mkdir(parents=True, exist_ok=True)
    (values_dir / "ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<resources>\n'
        '    <color name="ic_launcher_background">#1f1a31</color>\n'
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
        '    <monochrome android:drawable="@mipmap/ic_launcher_monochrome" />\n'
        '</adaptive-icon>\n'
    )
    (anydpi_dir / "ic_launcher.xml").write_text(adaptive_xml, encoding="utf-8")
    (anydpi_dir / "ic_launcher_round.xml").write_text(adaptive_xml, encoding="utf-8")
    print("Android Adaptive Icons (Google Pixel + Material You Monochrome) installate!")


if __name__ == "__main__":
    main()
