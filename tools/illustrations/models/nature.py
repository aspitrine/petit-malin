"""Sky, weather and plants."""

import math

from toybox import Blob, box, cone, cutter, cylinder, extrude, face, sphere, subtract, torus, tube

from .registry import model

FLOATING = {'azimuth': 0, 'elevation': 4, 'floor': False}


def puffs(center, color='white', scale=1.0):
    cx, cy, cz = center
    for dx, dz, r in ((0, 0.12, 0.42), (-0.45, -0.05, 0.32), (0.47, -0.02, 0.35), (-0.2, 0.32, 0.3), (0.25, 0.3, 0.32)):
        sphere((cx + dx * scale, cy, cz + dz * scale), (r * scale, r * scale * 0.8, r * scale), color, roughness=0.9)
    box((cx, cy, cz - 0.12 * scale), (1.2 * scale, 0.5 * scale, 0.3 * scale), color, bevel=0.14 * scale, roughness=0.9)


@model('sun')
def sun():
    head = Blob((0, 0, 1), (0.6, 0.4, 0.6), 'yellow', emission=0.12)
    for index in range(10):
        angle = math.radians(index * 36)
        cone((math.sin(angle) * 0.86, 0.05, 1 + math.cos(angle) * 0.86), 0.13, 0.0, 0.28, 'orange', rot=(0, index * 36, 0))
    face(head, eye_dx=0.17, eye_dz=0.08, mouth_dz=-0.12)
    return FLOATING


@model('moon')
def moon():
    crescent = sphere((0, 0, 1.0), (0.7, 0.45, 0.7), 'light_yellow', emission=0.12)
    subtract(crescent, cutter(sphere((0.38, -0.05, 1.18), (0.6, 0.8, 0.6), 'white')))
    tube([(-0.5, -0.35, 1.08), (-0.42, -0.4, 1.02), (-0.33, -0.36, 1.08)], 0.02, 'black')
    sphere((-0.45, -0.37, 0.9), (0.06, 0.03, 0.04), 'pink', roughness=0.8)
    for x, z, r in ((0.5, 1.45, 0.09), (0.55, 0.55, 0.06)):
        sphere((x, 0, z), r, 'gold', emission=0.4)
    return FLOATING


@model('cloud')
def cloud():
    puffs((0, 0, 1.0))
    return FLOATING


@model('rain')
def rain():
    puffs((0, 0, 1.35), 'light_grey', 0.9)
    for x, z in ((-0.4, 0.55), (0.05, 0.35), (0.45, 0.6), (-0.15, 0.85), (0.3, 0.95)):
        sphere((x, -0.05, z), 0.09, 'blue', roughness=0.1)
        cone((x, -0.05, z + 0.11), 0.088, 0.0, 0.17, 'blue', roughness=0.1)
    return FLOATING


@model('rainbow')
def rainbow():
    cut = cutter(box((0, 0, -0.6), (4, 2, 1.2), 'white', bevel=0))
    for index, color in enumerate(('red', 'orange', 'yellow', 'green', 'blue', 'purple')):
        band = torus((0, 0, 0.0), 1.0 - index * 0.11, 0.06, color, rot=(90, 0, 0), roughness=0.4)
        subtract(band, cut)
    for x in (-0.72, 0.72):
        puffs((x, -0.1, 0.08), 'white', 0.42)
    return FLOATING


@model('snowflake')
def snowflake():
    color = 'light_blue'
    cylinder((0, 0, 1), 0.14, 0.1, color, rot=(90, 0, 0), verts=6, roughness=0.15)
    for index in range(6):
        angle = index * 60
        rad = math.radians(angle)
        box((math.sin(rad) * 0.45, 0, 1 + math.cos(rad) * 0.45), (0.09, 0.09, 0.9), color, rot=(0, angle, 0), bevel=0.04, roughness=0.15)
        for along, length in ((0.45, 0.32), (0.7, 0.22)):
            for side in (-1, 1):
                branch = math.radians(angle + side * 50)
                cx, cz = math.sin(rad) * along, math.cos(rad) * along
                box(
                    (cx + math.sin(branch) * length / 2, 0, 1 + cz + math.cos(branch) * length / 2),
                    (0.07, 0.07, length),
                    color,
                    rot=(0, angle + side * 50, 0),
                    bevel=0.03,
                    roughness=0.15,
                )
        sphere((math.sin(rad) * 0.93, 0, 1 + math.cos(rad) * 0.93), 0.07, color, roughness=0.15)
    return FLOATING


@model('lightning')
def lightning():
    bolt = [(-0.05, 1.25), (0.55, 1.25), (0.22, 0.68), (0.55, 0.68), (-0.3, -0.35), (-0.02, 0.38), (-0.32, 0.38)]
    extrude(bolt, 0.22, 'yellow', loc=(0, 0, 0.3), bevel=0.05, emission=0.3)
    return {'azimuth': -16, 'elevation': 6, 'floor': False}


@model('flower')
def flower():
    tube([(0, 0.05, 0), (0.05, 0.05, 0.6), (0, 0.05, 1.2)], 0.05, 'green')
    for side, z in ((-1, 0.38), (1, 0.62)):
        Blob((side * 0.2, 0.05, z), (0.24, 0.05, 0.1), 'green', rot=(0, side * -30, 0))
    for index in range(6):
        angle = index * 60
        rad = math.radians(angle)
        Blob((math.sin(rad) * 0.28, 0, 1.35 + math.cos(rad) * 0.28), (0.15, 0.06, 0.25), 'pink', rot=(0, angle, 0))
    center = Blob((0, -0.06, 1.35), (0.17, 0.1, 0.17), 'yellow')
    face(center, eye_dx=0.06, eye_dz=0.03, size=0.028, blush=False, mouth_dz=-0.05)
    return {'azimuth': -10, 'elevation': 8}


@model('fir-tree')
def fir_tree():
    cylinder((0, 0, 0.22), 0.16, 0.44, 'brown')
    for z, radius, depth, color in ((0.75, 0.8, 0.8, 'dark_green'), (1.22, 0.62, 0.72, 'green'), (1.62, 0.44, 0.62, 'dark_green')):
        cone((0, 0, z), radius, 0.03, depth, color, bevel=0.08)
    return {'elevation': 10}
