#!/usr/bin/env python3
"""
Prepares the website carousel. Run it after adding or removing photos in gallery/.

    pip install pillow
    python scripts/update_gallery.py

Large JPG/PNG photos are resized to fast-loading .webp files (the original in
gallery/ is replaced), then assets/gallery-list.js is rewritten.
File listing and ordering come from build_gallery.py.
"""
import json

from PIL import Image, ImageOps

from build_gallery import ROOT, list_images

LIST_FILE = ROOT / "assets" / "gallery-list.js"


def main():
    names = []
    for path in list_images():
        if path.suffix.lower() != ".webp":
            target = path.with_suffix(".webp")
            if target.exists():
                raise SystemExit("%s and %s share a number. Rename one." % (path.name, target.name))
            with Image.open(path) as source:
                image = ImageOps.exif_transpose(source).convert("RGB")
            image.thumbnail((960, 720), Image.LANCZOS)
            image.save(target, "WEBP", quality=76, method=6)
            path.unlink()
            path = target
        names.append("gallery/" + path.name)
    LIST_FILE.write_text("window.GALLERY = %s;\n" % json.dumps(names, indent=2), encoding="utf-8")
    print("Carousel now has %d photos" % len(names))


if __name__ == "__main__":
    main()
