"""Renders every picture of the app as a transparent PNG sprite.

Usage (from the repository root):
    blender --background --factory-startup --python tools/illustrations/render.py -- [--only cat,dog] [--size 512]

Then `npm run illustrations:manifest` regenerates src/shared/visual/illustrations/manifest.ts.
"""

import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import bpy  # noqa: E402

import toybox  # noqa: E402
from models import MODELS  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUTPUT = os.path.join(ROOT, 'assets', 'illustrations')


def main() -> None:
    argv = sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument('--only', default='', help='comma separated picture ids')
    parser.add_argument('--size', type=int, default=512)
    parser.add_argument('--samples', type=int, default=64)
    parser.add_argument('--out', default=OUTPUT)
    args = parser.parse_args(argv)

    wanted = [name for name in args.only.split(',') if name] or list(MODELS)
    unknown = [name for name in wanted if name not in MODELS]
    if unknown:
        sys.exit(f'Unknown pictures: {", ".join(unknown)}')
    os.makedirs(args.out, exist_ok=True)

    for name in wanted:
        toybox.reset()
        toybox.setup_scene(args.size, args.samples)
        build = MODELS[name]
        view = build() or {}
        toybox.frame(**view)
        bpy.context.scene.render.filepath = os.path.join(args.out, f'{name}.png')
        bpy.ops.render.render(write_still=True)
        print(f'rendered {name}')


main()
