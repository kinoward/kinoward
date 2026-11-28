"""One-off asset prep: turns the 8 transparent Kino frames into palette PNG sprites.

Requires Pillow. Run from the repo root:
    python3 scripts/make-sprites.py
Reads  assets/kino/generated/frames/frame-01.png … frame-08.png (1536×1024, RGBA)
Writes assets/kino/sprite-hero.png  8 frames × 880 px wide (hero, 2× density)
       assets/kino/sprite-mini.png  8 frames × 320 px wide (footer)
       assets/kino/still.png        frame 1 at 1000 px wide (profile board)
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FRAMES = sorted((ROOT / 'assets/kino/generated/frames').glob('frame-*.png'))
CROP = (28, 12, 1508, 1016)  # rider + bike bounding box with a small margin
OUT = ROOT / 'assets/kino'


def palette_png(img: Image.Image, path: Path) -> None:
    img.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(path, 'PNG', optimize=True)
    print(f'{path.relative_to(ROOT)}  {img.width}×{img.height}  {path.stat().st_size / 1024:.0f} KB')


def sprite(frame_width: int, name: str) -> None:
    frames = [Image.open(f).convert('RGBA').crop(CROP) for f in FRAMES]
    height = round(frames[0].height * frame_width / frames[0].width)
    sheet = Image.new('RGBA', (frame_width * len(frames), height))
    for i, frame in enumerate(frames):
        sheet.paste(frame.resize((frame_width, height), Image.LANCZOS), (i * frame_width, 0))
    palette_png(sheet, OUT / name)


if len(FRAMES) != 8:
    raise SystemExit(f'expected 8 frames, found {len(FRAMES)}')
sprite(880, 'sprite-hero.png')
sprite(320, 'sprite-mini.png')
still = Image.open(FRAMES[0]).convert('RGBA').crop(CROP)
palette_png(still.resize((1000, round(still.height * 1000 / still.width)), Image.LANCZOS), OUT / 'still.png')
