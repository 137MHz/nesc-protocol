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

    # Genera le 9 varianti aggiuntive compatibili Google Pixel (Adaptive + Monochrome)
    variants = [
        ("gold", "#0b0905", (255, 209, 102), (255, 159, 28)),
        ("crimson", "#120509", (255, 42, 85), (255, 117, 143)),
        ("matrix", "#030d06", (0, 255, 102), (57, 255, 136)),
        ("void", "#090514", (168, 85, 247), (232, 121, 249)),
        ("solar", "#140a04", (255, 138, 61), (250, 204, 21)),
        ("ice", "#040d14", (125, 211, 252), (0, 240, 255)),
        ("noir", "#09090b", (248, 250, 252), (148, 163, 184)),
        ("moon", "#070918", (253, 224, 71), (125, 211, 252)),
        ("eye", "#080614", (0, 240, 255), (255, 43, 214)),
    ]
    bg_colors_xml = ['<?xml version="1.0" encoding="utf-8"?>', '<resources>']
    fg_dir = RES / "mipmap-xxxhdpi"
    fg_dir.mkdir(parents=True, exist_ok=True)
    for vid, bg_hex, c1, c2 in variants:
        bg_colors_xml.append(f'    <color name="ic_launcher_bg_{vid}">{bg_hex}</color>')
        sz = 432
        # Cornice ottagonale stile Carte Tarocchi NESC nella safe-zone 66% Google Pixel
        oct_pts = [(134, 98), (298, 98), (334, 134), (334, 298), (298, 334), (134, 334), (98, 298), (98, 134)]
        fg = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
        dr = ImageDraw.Draw(fg)
        dr.polygon(oct_pts, outline=(*c1, 230), width=10)
        dr.ellipse((136, 136, 296, 296), outline=(*c2, 240), width=10)
        dr.polygon([(216, 138), (290, 272), (142, 272)], outline=(*c1, 255), width=10)
        dr.ellipse((196, 212, 236, 252), fill=(*c2, 255))
        fg.save(fg_dir / f"ic_launcher_{vid}_fg.png", "PNG")

        mono = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
        dm = ImageDraw.Draw(mono)
        dm.polygon(oct_pts, outline=(255, 255, 255, 255), width=10)
        dm.ellipse((136, 136, 296, 296), outline=(255, 255, 255, 255), width=10)
        dm.polygon([(216, 138), (290, 272), (142, 272)], outline=(255, 255, 255, 255), width=10)
        dm.ellipse((196, 212, 236, 252), fill=(255, 255, 255, 255))
        mono.save(fg_dir / f"ic_launcher_{vid}_mono.png", "PNG")

        v_xml = (
            '<?xml version="1.0" encoding="utf-8"?>\n'
            '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
            f'    <background android:drawable="@color/ic_launcher_bg_{vid}" />\n'
            f'    <foreground android:drawable="@mipmap/ic_launcher_{vid}_fg" />\n'
            f'    <monochrome android:drawable="@mipmap/ic_launcher_{vid}_mono" />\n'
            '</adaptive-icon>\n'
        )
        (anydpi_dir / f"ic_launcher_{vid}.xml").write_text(v_xml, encoding="utf-8")

    bg_colors_xml.append('</resources>')
    (values_dir / "ic_launcher_variants_bg.xml").write_text("\n".join(bg_colors_xml) + "\n", encoding="utf-8")
    print("Android Adaptive Icons (Google Pixel + 10 varianti) installate!")


if __name__ == "__main__":
    main()
