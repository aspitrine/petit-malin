"""Assembles rendered sprites into one labelled-by-order grid on the app background, for visual review.

Usage:
    blender --background --factory-startup --python tools/illustrations/contact_sheet.py -- <sprites dir> <out.png> [columns]
Sprites are laid out in alphabetical order.
"""

import os
import sys

import bpy
import numpy as np

BACKGROUND = np.array([0xFB, 0xF6, 0xEE, 0xFF], dtype=np.float32) / 255


def load(path):
    image = bpy.data.images.load(path)
    width, height = image.size
    pixels = np.array(image.pixels[:], dtype=np.float32).reshape(height, width, 4)
    bpy.data.images.remove(image)
    return pixels


def main():
    argv = sys.argv[sys.argv.index('--') + 1 :]
    folder, output = argv[0], argv[1]
    columns = int(argv[2]) if len(argv) > 2 else 8
    names = sorted(name for name in os.listdir(folder) if name.endswith('.png'))
    tiles = [load(os.path.join(folder, name)) for name in names]
    size = max(max(tile.shape[:2]) for tile in tiles)
    rows = (len(tiles) + columns - 1) // columns
    sheet = np.tile(BACKGROUND, (rows * size, columns * size, 1))
    for index, tile in enumerate(tiles):
        # Blender stores rows bottom-up: fill the grid from the top.
        row, column = rows - 1 - index // columns, index % columns
        alpha = tile[..., 3:4]
        y = row * size + (size - tile.shape[0]) // 2
        x = column * size + (size - tile.shape[1]) // 2
        area = sheet[y : y + tile.shape[0], x : x + tile.shape[1]]
        area[..., :3] = tile[..., :3] * alpha + area[..., :3] * (1 - alpha)
    image = bpy.data.images.new('sheet', columns * size, rows * size, alpha=True)
    image.pixels = sheet.ravel()
    image.filepath_raw = output
    image.file_format = 'PNG'
    image.save()
    print('\n'.join(f'{index}: {name[:-4]}' for index, name in enumerate(names)))


main()
