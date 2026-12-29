#!/usr/bin/env python3
"""Prepare web-optimized images and PDF catalog from media/ into public/.

Leaves originals in media/ untouched. Requires Pillow and poppler's pdfimages.
"""

from __future__ import annotations

import shutil
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
MEDIA_DIR = ROOT / "media"
PUBLIC_DIR = ROOT / "public"
IMAGES_DIR = PUBLIC_DIR / "images"
OG_DIR = IMAGES_DIR / "og"

PDF_PATH = MEDIA_DIR / "Catálogo_20261221_205645_0000.pdf"
LOGO_PATH = MEDIA_DIR / "Logo de Chofo Artesanías_20261221_204440_0000.png"

CANVAS_BG = (248, 244, 227)  # #F8F4E3
WARM_LINEN_BG = (239, 234, 215)  # #EFEAD7
HAIRLINE = (223, 215, 193)  # #DFD7C1
OLIVE_ACCENT = (78, 94, 42)  # #4E5E2A
PAPER_BG = (252, 251, 245)  # #FCFBF5
MAX_SIDE = 1200
WEBP_QUALITY = 82

PRODUCT_OG_MAP: list[tuple[str, str]] = [
    ("aretes-papa-noel-0daa4369", "aretes-papa-noel.webp"),
    ("aretes-gorro-navideno-468f501b", "aretes-gorro-navideno.webp"),
    ("aretes-muneco-nieve-b833ae95", "aretes-muneco-nieve.webp"),
    ("aretes-margarita-2e5c4f03", "aretes-margarita.webp"),
    ("aretes-monstera-f7aaba36", "aretes-monstera.webp"),
    ("aretes-colgantes-flor-7271914d", "aretes-colgantes-flor.webp"),
    ("gorro-nutria-navideno-84a02d41", "gorro-nutria-1.webp"),
    ("gorro-zigzag-borde-rojo-c844444d", "gorro-borde-rojo-1.webp"),
    ("gorro-zigzag-borde-verde-e065eb73", "gorro-borde-verde.webp"),
    ("gorro-franjas-crema-42d7c863", "gorro-franjas-crema.webp"),
    ("gorro-pompon-navideno-524af66d", "gorro-pompon-navideno.webp"),
    ("bufanda-tejida-encargo-3564dd5e", "bufanda-pastel-1.webp"),
]


def save_webp(img: Image.Image, dest: Path, max_side: int = MAX_SIDE, quality: int = WEBP_QUALITY) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    work = img.copy()
    if work.mode not in ("RGB", "RGBA"):
        work = work.convert("RGB")
    if work.mode == "RGBA":
        bg = Image.new("RGB", work.size, WARM_LINEN_BG)
        bg.paste(work, mask=work.split()[-1])
        work = bg
    w, h = work.size
    if max(w, h) > max_side:
        scale = max_side / float(max(w, h))
        work = work.resize((int(round(w * scale)), int(round(h * scale))), Image.Resampling.LANCZOS)
    work.save(dest, "WEBP", quality=quality, method=6)
    size_kb = dest.stat().st_size / 1024
    print(f"  wrote {dest.relative_to(ROOT)} ({work.size[0]}x{work.size[1]}, {size_kb:.1f} KB)")


def process_media_photo(
    src_name: str,
    dest_name: str,
    rotate_cw_90: bool = False,
    crop_box: tuple[float, float, float, float] | None = None,
) -> None:
    src = MEDIA_DIR / src_name
    if not src.exists():
        raise FileNotFoundError(f"Missing media file: {src}")
    with Image.open(src) as raw:
        img = ImageOps.exif_transpose(raw)
        if rotate_cw_90:
            img = img.rotate(-90, expand=True)
        if crop_box is not None:
            w, h = img.size
            l, t, r, b = crop_box
            img = img.crop((int(w * l), int(h * t), int(w * r), int(h * b)))
        save_webp(img, IMAGES_DIR / dest_name)


def composite_pdf_cutout(rgb_path: Path, mask_path: Path | None, padding: int = 28) -> Image.Image:
    rgb = Image.open(rgb_path).convert("RGB")
    if mask_path and mask_path.exists():
        mask = Image.open(mask_path).convert("L")
        if mask.size != rgb.size:
            mask = mask.resize(rgb.size, Image.Resampling.LANCZOS)
        # Check if mask is mostly dark outside edges (standard alpha) or inverted
        bbox = mask.getbbox()
        canvas = Image.new("RGB", rgb.size, WARM_LINEN_BG)
        canvas.paste(rgb, mask=mask)
        if bbox:
            l, t, r, b = bbox
            l = max(0, l - padding)
            t = max(0, t - padding)
            r = min(rgb.size[0], r + padding)
            b = min(rgb.size[1], b + padding)
            canvas = canvas.crop((l, t, r, b))
        return canvas
    return rgb


def extract_pdf_assets() -> None:
    print("Extracting selected images from catalog PDF...")
    with tempfile.TemporaryDirectory(prefix="chofo_pdfimg_") as tmp:
        tmp_dir = Path(tmp)
        subprocess.run(
            ["pdfimages", "-png", str(PDF_PATH), str(tmp_dir / "img")],
            check=True,
        )
        extracted = sorted(tmp_dir.glob("img-*.png"))
        print(f"  pdfimages extracted {len(extracted)} files")

        # Index by pdfimages number: img-000.png -> 0
        by_num: dict[int, Path] = {}
        for p in extracted:
            num_str = p.stem.split("-")[-1]
            by_num[int(num_str)] = p

        # Page 2 image 0: Elsa & Sofía together (800x600)
        if 0 in by_num:
            with Image.open(by_num[0]) as im:
                save_webp(im, IMAGES_DIR / "nosotras-juntas.webp")

        # Page 3 image 1: Sofía crafting (482x640)
        if 1 in by_num:
            with Image.open(by_num[1]) as im:
                save_webp(im, IMAGES_DIR / "sofia-tejiendo.webp")

        # Page 14 FAC cutouts (42/43 is a decorative Canva brushstroke, skip it):
        # 44/45: shark-mouth turboprop + Kfir delta-wing jet
        # 46/47: FAC 1683 transport plane
        if 44 in by_num:
            comp = composite_pdf_cutout(by_num[44], by_num.get(45))
            save_webp(comp, IMAGES_DIR / "custom-aviones-fac-1.webp")
        if 46 in by_num:
            comp = composite_pdf_cutout(by_num[46], by_num.get(47))
            save_webp(comp, IMAGES_DIR / "custom-aviones-fac-2.webp")


def prepare_logo_and_favicon() -> None:
    print("Preparing logo and favicon...")
    with Image.open(LOGO_PATH) as raw:
        img = raw.convert("RGB")
        # Trim the thin gray outer border from the logo export (approx 2% each side)
        w, h = img.size
        margin_x = int(w * 0.025)
        margin_y = int(h * 0.025)
        trimmed = img.crop((margin_x, margin_y, w - margin_x, h - margin_y))
        # Crop vertically slightly tighter around the hummingbird + wordmark
        inner = trimmed.crop((int(trimmed.size[0] * 0.08), int(trimmed.size[1] * 0.14), int(trimmed.size[0] * 0.92), int(trimmed.size[1] * 0.80)))
        save_webp(inner, IMAGES_DIR / "logo.webp", max_side=900, quality=88)

        # Favicon strictly from the hummingbird + leaf motif (above the wordmark).
        # Exact non-background bbox in the 2000x2000 source is x=612..1370, y=490..1110.
        bg_color = (248, 244, 227)  # #F8F4E3
        fav_crop = img.crop((612, 490, 1370, 1110))
        side = int(max(fav_crop.size) * 1.18)
        square = Image.new("RGB", (side, side), bg_color)
        square.paste(fav_crop, ((side - fav_crop.size[0]) // 2, (side - fav_crop.size[1]) // 2))
        fav = square.resize((128, 128), Image.Resampling.LANCZOS)
        fav.save(IMAGES_DIR / "favicon.png", "PNG", optimize=True)
        src_fav = ROOT / "src" / "favicon.png"
        fav.save(src_fav, "PNG", optimize=True)
        print(f"  wrote {(IMAGES_DIR / 'favicon.png').relative_to(ROOT)} (128x128)")
        print(f"  wrote {src_fav.relative_to(ROOT)} (128x128)")


def fit_cover(im: Image.Image, width: int, height: int) -> Image.Image:
    return ImageOps.fit(im.convert("RGB"), (width, height), method=Image.Resampling.LANCZOS)


def prepare_og_images() -> None:
    print("Preparing 1200x630 Open Graph social previews...")
    OG_DIR.mkdir(parents=True, exist_ok=True)
    with Image.open(IMAGES_DIR / "logo.webp") as raw_logo:
        logo_rgb = raw_logo.convert("RGB")

    # 1. Site-wide og-cover.png (1200x630): left brand logo, right 2-photo craft collage
    cover = Image.new("RGB", (1200, 630), CANVAS_BG)
    draw = ImageDraw.Draw(cover)
    draw.rectangle([0, 0, 1200, 10], fill=OLIVE_ACCENT)
    draw.rectangle([0, 620, 1200, 630], fill=OLIVE_ACCENT)

    logo_for_cover = ImageOps.contain(logo_rgb, (500, 440), method=Image.Resampling.LANCZOS)
    cover.paste(
        logo_for_cover,
        ((620 - logo_for_cover.size[0]) // 2, (630 - logo_for_cover.size[1]) // 2),
    )

    # Vertical hairline divider
    draw.line([(624, 52), (624, 578)], fill=HAIRLINE, width=2)

    # Right craft showcase frames (gorro nutria + monstera earrings)
    with Image.open(IMAGES_DIR / "gorro-nutria-1.webp") as g_im:
        left_photo = fit_cover(g_im, 250, 490)
    with Image.open(IMAGES_DIR / "aretes-monstera.webp") as m_im:
        top_right = fit_cover(m_im, 232, 235)
    with Image.open(IMAGES_DIR / "bufanda-pastel-1.webp") as b_im:
        bot_right = fit_cover(b_im, 232, 235)

    for box, photo in [
        ((654, 62, 920, 568), left_photo),
        ((936, 62, 1184, 313), top_right),
        ((936, 329, 1184, 568), bot_right),
    ]:
        draw.rectangle(box, fill=PAPER_BG, outline=HAIRLINE, width=2)
        px = box[0] + 8
        py = box[1] + 8
        pw = box[2] - box[0] - 16
        ph = box[3] - box[1] - 16
        resized = fit_cover(photo, pw, ph)
        cover.paste(resized, (px, py))

    cover_path = IMAGES_DIR / "og-cover.png"
    cover.save(cover_path, "PNG", optimize=True)
    print(f"  wrote {cover_path.relative_to(ROOT)} (1200x630, {cover_path.stat().st_size / 1024:.1f} KB)")

    # 2. Per-product 1200x630 JPG social previews
    logo_for_prod = ImageOps.contain(logo_rgb, (430, 380), method=Image.Resampling.LANCZOS)
    for slug, img_name in PRODUCT_OG_MAP:
        card = Image.new("RGB", (1200, 630), CANVAS_BG)
        cdraw = ImageDraw.Draw(card)
        cdraw.rectangle([0, 0, 1200, 10], fill=OLIVE_ACCENT)
        cdraw.rectangle([0, 620, 1200, 630], fill=OLIVE_ACCENT)

        # Left framed product image
        frame = (48, 46, 632, 584)
        cdraw.rectangle(frame, fill=PAPER_BG, outline=HAIRLINE, width=2)
        with Image.open(IMAGES_DIR / img_name) as prod_im:
            cropped = fit_cover(prod_im, frame[2] - frame[0] - 20, frame[3] - frame[1] - 20)
            card.paste(cropped, (frame[0] + 10, frame[1] + 10))

        # Right brand logo
        lx = 660 + (500 - logo_for_prod.size[0]) // 2
        ly = (630 - logo_for_prod.size[1]) // 2
        card.paste(logo_for_prod, (lx, ly))

        dest = OG_DIR / f"{slug}.jpg"
        card.save(dest, "JPEG", quality=86, optimize=True, progressive=True)
        print(f"  wrote {dest.relative_to(ROOT)} (1200x630, {dest.stat().st_size / 1024:.1f} KB)")


def main() -> None:
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)

    # Copy downloadable PDF catalog
    dest_pdf = PUBLIC_DIR / "catalogo.pdf"
    shutil.copy2(PDF_PATH, dest_pdf)
    print(f"Copied catalog PDF -> {dest_pdf.relative_to(ROOT)} ({dest_pdf.stat().st_size / (1024*1024):.1f} MB)")

    prepare_logo_and_favicon()
    extract_pdf_assets()

    print("Processing product photos from media/...")
    # Aretes Tejidos
    process_media_photo("IMG_20261213_002938.jpg", "aretes-papa-noel.webp", rotate_cw_90=True)
    process_media_photo("IMG-20261205-WA0044.jpg", "aretes-gorro-navideno.webp")
    process_media_photo("IMG_20261213_002849.jpg", "aretes-muneco-nieve.webp")
    process_media_photo("IMG-20261208-WA0005.jpg", "aretes-margarita.webp")
    process_media_photo("IMG-20261205-WA0028.jpg", "aretes-monstera.webp")
    process_media_photo("IMG-20261208-WA0001.jpg", "aretes-colgantes-flor.webp")

    # Gorros Tejidos
    process_media_photo("IMG-20261205-WA0049.jpg", "gorro-borde-rojo-1.webp")
    process_media_photo("IMG-20261205-WA0040.jpg", "gorro-borde-rojo-2.webp")
    process_media_photo("IMG-20261205-WA0047.jpg", "gorro-borde-verde.webp")
    process_media_photo("IMG-20261205-WA0048.jpg", "gorro-franjas-crema.webp", rotate_cw_90=True)
    process_media_photo("IMG-20261205-WA0026.jpg", "gorro-pompon-navideno.webp")
    process_media_photo("IMG-20261205-WA0021.jpg", "gorro-nutria-1.webp")
    process_media_photo("IMG-20261205-WA0013.jpg", "gorro-nutria-2.webp")
    process_media_photo("IMG-20261205-WA0017.jpg", "gorro-nutria-3.webp")

    # Bufandas Tejidas
    process_media_photo("IMG-20260815-WA0023.jpg", "bufanda-pastel-1.webp")
    process_media_photo("IMG-20260815-WA0037.jpg", "bufanda-pastel-2.webp")
    process_media_photo("IMG-20260815-WA0027.jpg", "bufanda-pastel-3.webp")
    process_media_photo("IMG-20260815-WA0040.jpg", "bufanda-pastel-4.webp")

    prepare_og_images()

    print("Done.")


if __name__ == "__main__":
    main()
