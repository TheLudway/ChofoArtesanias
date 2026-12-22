#!/usr/bin/env python3
"""Prepare web-optimized images and PDF catalog from media/ into public/.

Leaves originals in media/ untouched. Requires Pillow and poppler's pdfimages.
"""

from __future__ import annotations

import shutil
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
MEDIA_DIR = ROOT / "media"
PUBLIC_DIR = ROOT / "public"
IMAGES_DIR = PUBLIC_DIR / "images"

PDF_PATH = MEDIA_DIR / "Catálogo_20261221_205645_0000.pdf"
LOGO_PATH = MEDIA_DIR / "Logo de Chofo Artesanías_20261221_204440_0000.png"

WARM_LINEN_BG = (239, 234, 215)  # #EFEAD7
MAX_SIDE = 1200
WEBP_QUALITY = 82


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

    print("Done.")


if __name__ == "__main__":
    main()
