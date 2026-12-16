"""Resize every image in img/ to at most 600 px and save as JPEG (white background for transparent PNGs).
Usage: python tools/optimize-images.py   (needs Pillow: pip install pillow)"""
import glob, os
from PIL import Image

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img")
for f in sorted(glob.glob(os.path.join(root, "*"))):
    im = Image.open(f)
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGB", im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[3])
        im = bg
    else:
        im = im.convert("RGB")
    im.thumbnail((600, 600))
    im.save(f, "JPEG", quality=82)
print("ok")
