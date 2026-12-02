"""One frame per beat, tiled into contact.png (LOOK.md: "Before you show me").

  python contact.py                  # from the page (fast, no motion blur), every beat
  python contact.py --from 16 --to 32 --cols 4 --out cache/contact-s3.png
  python contact.py --video clip.mp4 # from the finished video
"""
import argparse
import asyncio
import subprocess
from pathlib import Path

from playwright.async_api import async_playwright

import render

HERE = Path(__file__).resolve().parent


async def from_page(tl, beats, out_dir):
    port = render.serve()
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        page = await render.open_page(browser, f'http://127.0.0.1:{port}/{HERE.name}/index.html', tl['width'], tl['height'])
        files = []
        for beat in beats:
            await page.evaluate(f'window.seek({beat * 60 / tl["bpm"]!r})')
            path = out_dir / f'beat-{beat:06.2f}.png'
            await page.screenshot(path=str(path))
            files.append(path)
        await browser.close()
    return files


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='start', type=float, default=0)
    ap.add_argument('--to', dest='end', type=float, default=None)
    ap.add_argument('--step', type=float, default=1)
    ap.add_argument('--cols', type=int, default=10)
    ap.add_argument('--video', default=None)
    ap.add_argument('--out', default='contact.png')
    args = ap.parse_args()
    tl = render.load_timeline(HERE / 'timeline.js')
    end = tl['duration'] if args.end is None else args.end
    beats = [args.start + i * args.step for i in range(int((end - args.start) / args.step + 1e-9) + 1) if args.start + i * args.step < tl['duration']]
    out_dir = HERE / 'cache' / 'contact'
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob('*.png'):
        old.unlink()
    if args.video:
        files = []
        for beat in beats:
            path = out_dir / f'beat-{beat:06.2f}.png'
            subprocess.run([render.FFMPEG, '-loglevel', 'error', '-y', '-ss', f'{beat * 60 / tl["bpm"]:.4f}', '-i', str(HERE / args.video), '-frames:v', '1', str(path)], check=True)
            files.append(path)
    else:
        files = asyncio.run(from_page(tl, beats, out_dir))
    rows = (len(files) + args.cols - 1) // args.cols
    inputs = sum([['-i', str(f)] for f in files], [])
    labels = ''.join(f"[{i}]scale=384:216,drawtext=text='{b:g}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6[v{i}];" for i, b in enumerate(beats))
    pads = ''.join(f'[v{i}]' for i in range(len(files)))
    blanks = rows * args.cols - len(files)
    if blanks:
        labels += ''.join(f'color=c=black:s=384x216:d=1[x{j}];' for j in range(blanks))
        pads += ''.join(f'[x{j}]' for j in range(blanks))
    layout = '|'.join(f'{(i % args.cols) * 384}_{(i // args.cols) * 216}' for i in range(rows * args.cols))
    graph = f'{labels}{pads}xstack=inputs={rows * args.cols}:layout={layout}'
    subprocess.run([render.FFMPEG, '-loglevel', 'error', '-y', *inputs, '-filter_complex', graph, '-frames:v', '1', str(HERE / args.out)], check=True)
    print(f'{len(files)} beats -> {args.out}')


if __name__ == '__main__':
    main()
