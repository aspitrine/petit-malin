"""Recognisable top-down vehicles for Rush Hour: front points right (+X).

The tyres, bonnet, glazed cabin, mirrors, lights and separate truck cargo box are
modelled in 3D. Rectangular transparent renders fit the two- and three-cell pieces.
"""

import bpy

from toybox import box, cylinder, extrude

from .registry import model

COLORS = ('red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink')


def wheels(axles):
    for x in axles:
        for side in (-1, 1):
            cylinder((x, side * 0.44, 0.23), 0.21, 0.16, 'black',
                     rot=(90, 0, 0), bevel=0.035, roughness=0.85)
            cylinder((x, side * 0.525, 0.23), 0.11, 0.018, 'light_grey',
                     rot=(90, 0, 0), bevel=0.008, roughness=0.25)


def lights(front, rear):
    for side in (-1, 1):
        box((front, side * 0.27, 0.55), (0.15, 0.19, 0.055),
            'light_yellow', bevel=0.025, emission=0.35, roughness=0.2)
        box((rear, side * 0.29, 0.52), (0.09, 0.16, 0.045),
            'dark_red', bevel=0.018, roughness=0.2)


def mirrors(x, color, height):
    for side in (-1, 1):
        box((x, side * 0.43, height - 0.025), (0.06, 0.16, 0.035), 'black', bevel=0.012)
        box((x + 0.025, side * 0.5, height), (0.14, 0.09, 0.065), color, bevel=0.025)


def car(color):
    wheels((-0.65, 0.65))
    box((0, 0, 0.26), (1.9, 0.8, 0.15), 'black', bevel=0.08)
    extrude([(-0.98, -0.29), (-0.83, -0.42), (0.7, -0.42), (0.96, -0.3),
             (1.01, -0.14), (1.01, 0.14), (0.96, 0.3), (0.7, 0.42),
             (-0.83, 0.42), (-0.98, 0.29)],
            0.25, color, loc=(0, 0, 0.41), rot=(0, 0, 0), bevel=0.065, roughness=0.28)
    # A raised cabin, with separate front/rear windscreens and a painted roof.
    box((-0.13, 0, 0.65), (1.05, 0.72, 0.34), 'navy', bevel=0.14, roughness=0.18)
    box((-0.14, 0, 0.84), (0.55, 0.65, 0.09), color, bevel=0.06, roughness=0.24)
    box((0.29, 0, 0.76), (0.29, 0.65, 0.055), '#5A88A3', rot=(0, 27, 0), bevel=0.035, roughness=0.3)
    box((-0.57, 0, 0.74), (0.23, 0.62, 0.045), '#5A88A3', rot=(0, -28, 0), bevel=0.025, roughness=0.3)
    box((0.28, -0.17, 0.8), (0.2, 0.035, 0.015), 'white', rot=(0, 27, 0), bevel=0.008)
    for side in (-1, 1):
        box((-0.14, side * 0.357, 0.67), (0.035, 0.025, 0.24), color, bevel=0.008)
        box((-0.36, side * 0.42, 0.52), (0.15, 0.025, 0.026), 'light_grey', bevel=0.01)
    mirrors(0.22, color, 0.65)
    box((0.7, 0, 0.56), (0.42, 0.65, 0.035), color, bevel=0.08, roughness=0.22)
    box((0.98, 0, 0.36), (0.08, 0.68, 0.08), 'light_grey', bevel=0.025)
    box((-0.99, 0, 0.33), (0.06, 0.68, 0.065), 'light_grey', bevel=0.02)
    lights(0.91, -0.93)
    if color == 'red':
        # A cream racing stripe makes the exit car immediately recognisable.
        box((-0.14, 0, 0.89), (0.5, 0.11, 0.012), 'cream', bevel=0.005)
        box((0.7, 0, 0.585), (0.38, 0.11, 0.012), 'cream', bevel=0.005)


def truck(color):
    wheels((-1.08, -0.56, 1.03))
    box((0, 0, 0.27), (2.95, 0.8, 0.17), 'black', bevel=0.06)
    # Cargo box and driver cab have distinct silhouettes, with a gap between them.
    box((-0.52, 0, 0.69), (1.88, 0.88, 0.82), color, bevel=0.085, roughness=0.35)
    box((-0.52, 0, 1.115), (1.78, 0.81, 0.045), color, bevel=0.04, roughness=0.27)
    for x in (-1.08, -0.7, -0.32, 0.06):
        box((x, 0, 1.145), (0.025, 0.73, 0.025), 'light_grey', bevel=0.01)
    box((-1.47, 0, 0.67), (0.035, 0.79, 0.67), 'light_grey', bevel=0.02)
    box((0.99, 0, 0.6), (0.91, 0.86, 0.62), color, bevel=0.11, roughness=0.28)
    box((0.82, 0, 0.96), (0.5, 0.76, 0.12), color, bevel=0.055)
    box((1.17, 0, 0.89), (0.25, 0.71, 0.055), 'navy', rot=(0, 20, 0), bevel=0.03)
    box((1.18, 0, 0.915), (0.2, 0.64, 0.035), '#5A88A3', rot=(0, 20, 0), bevel=0.025, roughness=0.3)
    box((1.18, -0.17, 0.94), (0.14, 0.035, 0.014), 'white', rot=(0, 20, 0), bevel=0.006)
    for side in (-1, 1):
        box((0.82, side * 0.425, 0.77), (0.34, 0.028, 0.23), 'light_blue', bevel=0.035, roughness=0.15)
    mirrors(1.11, color, 0.79)
    box((1.46, 0, 0.35), (0.07, 0.83, 0.09), 'light_grey', bevel=0.025)
    lights(1.4, -1.43)


def register_vehicle(kind, color):
    @model(f'parking-{kind}-{color}')
    def build():
        # Small game pieces need clean shaded silhouettes rather than heavy contour lines.
        bpy.context.scene.render.use_freestyle = False
        (car if kind == 'car' else truck)(color)
        return {'azimuth': 0, 'elevation': 90, 'margin': 1.04, 'floor': False,
                'aspect_ratio': 2 if kind == 'car' else 3}


for color in COLORS:
    register_vehicle('car', color)
    register_vehicle('truck', color)
