"""Everyday objects."""

import math

import bpy

from toybox import Blob, box, cone, cutter, cylinder, eye, extrude, sphere, subtract, torus, tube

from .registry import model


@model('house')
def house():
    box((0, 0, 0.55), (1.4, 1.1, 1.1), 'cream', bevel=0.06)
    extrude([(-0.88, 0.0), (0.88, 0.0), (0.0, 0.8)], 1.3, 'red', loc=(0, 0, 1.08), bevel=0.06)
    box((0.42, 0.2, 1.55), (0.22, 0.22, 0.5), 'dark_red', bevel=0.04)
    box((0.15, -0.56, 0.38), (0.34, 0.04, 0.62), 'brown', bevel=0.05)
    sphere((0.27, -0.6, 0.36), 0.035, 'gold')
    box((-0.4, -0.56, 0.72), (0.34, 0.04, 0.32), 'light_blue', bevel=0.04, roughness=0.15)
    box((-0.4, -0.585, 0.72), (0.36, 0.02, 0.04), 'white', bevel=0.01)
    box((-0.71, 0.0, 0.62), (0.04, 0.34, 0.32), 'light_blue', bevel=0.04, roughness=0.15)
    for x in (-0.4, 0.4):
        Blob((x, -0.68, 0.12), (0.18, 0.1, 0.12), 'green')
    return {'azimuth': -28}


@model('balloon')
def balloon():
    Blob((0, 0, 1.3), (0.5, 0.5, 0.6), 'red', taper=(0.78, 1.0), roughness=0.15)
    sphere((0, 0, 0.7), (0.07, 0.07, 0.06), 'dark_red')
    tube([(0, 0, 0.68), (0.08, 0, 0.4), (-0.06, 0, 0.15), (0.03, 0, 0.0)], 0.012, 'dark_grey')
    sphere((-0.18, -0.38, 1.5), (0.06, 0.04, 0.12), 'white', emission=0.8)
    return {'azimuth': -10, 'elevation': 6, 'floor': False}


@model('robot')
def robot():
    box((0, 0, 0.78), (0.8, 0.6, 0.7), 'light_grey', bevel=0.12, roughness=0.3)
    box((0, -0.3, 0.8), (0.42, 0.02, 0.3), 'teal', bevel=0.04)
    for x, color in ((-0.1, 'red'), (0.1, 'yellow')):
        sphere((x, -0.32, 0.85), 0.05, color, emission=0.6)
    head = box((0, 0, 1.42), (0.72, 0.56, 0.5), 'light_grey', bevel=0.14, roughness=0.3)
    box((0, -0.28, 1.43), (0.56, 0.02, 0.34), 'navy', bevel=0.06, roughness=0.15)
    for x in (-0.13, 0.13):
        sphere((x, -0.3, 1.47), (0.065, 0.03, 0.065), 'light_blue', emission=2.0)
    tube([(-0.08, -0.3, 1.35), (0, -0.31, 1.32), (0.08, -0.3, 1.35)], 0.012, 'light_blue')
    tube([(0, 0, 1.66), (0, 0, 1.88)], 0.025, 'dark_grey')
    sphere((0, 0, 1.92), 0.07, 'red', emission=0.5)
    for side in (-1, 1):
        sphere((side * 0.39, 0, 1.42), (0.05, 0.12, 0.12), 'teal')
        tube([(side * 0.42, 0, 0.95), (side * 0.6, -0.05, 0.7), (side * 0.6, -0.1, 0.5)], 0.06, 'dark_grey')
        sphere((side * 0.6, -0.1, 0.46), 0.1, 'teal')
        cylinder((side * 0.2, 0, 0.3), 0.08, 0.2, 'dark_grey')
        box((side * 0.2, -0.05, 0.1), (0.24, 0.34, 0.16), 'teal', bevel=0.06)
    return {'elevation': 12}


@model('rock')
def rock():
    texture = bpy.data.textures.new('lumps', 'CLOUDS')
    texture.noise_scale = 0.55
    for loc, radii in (((0, 0, 0.42), (0.75, 0.62, 0.48)), ((0.75, -0.25, 0.16), (0.24, 0.2, 0.16))):
        stone = sphere(loc, radii, 'grey', roughness=0.85)
        displace = stone.modifiers.new('lumps', 'DISPLACE')
        displace.texture = texture
        displace.strength = 0.18
        displace.mid_level = 0.5
    sphere((-0.25, -0.5, 0.62), (0.12, 0.05, 0.06), 'light_green', roughness=0.9)
    return {'elevation': 18}


@model('basket')
def basket():
    Blob((0, 0, 0.45), (0.78, 0.72, 0.45), 'light_brown', taper=(0.78, 1.0), roughness=0.75)
    cylinder((0, 0, 0.78), 0.74, 0.04, 'dark_brown', bevel=0.01, roughness=0.9)
    torus((0, 0, 0.8), 0.75, 0.06, 'brown', roughness=0.7)
    for z in (0.3, 0.52):
        radius = 0.78 * (0.78 + 0.22 * (z / 0.45)) * math.sqrt(max(0.0, 1 - ((z - 0.45) / 0.45) ** 2))
        torus((0, 0, z), radius, 0.03, 'brown', roughness=0.7)
    tube([(-0.72, 0, 0.8), (-0.6, 0, 1.3), (0, 0, 1.55), (0.6, 0, 1.3), (0.72, 0, 0.8)], 0.05, 'brown')
    return {'elevation': 26}


@model('umbrella')
def umbrella():
    canopy = sphere((0, 0, 1.2), (0.95, 0.95, 0.55), 'red', roughness=0.35)
    subtract(canopy, cutter(box((0, 0, 0.8), (2.4, 2.4, 0.8), 'red')))
    for index in range(8):
        theta = math.radians(index * 45 + 22.5)
        rib = []
        for step in range(7):
            phi = math.radians(step * 15)
            rib.append((math.cos(theta) * 0.96 * math.cos(phi), math.sin(theta) * 0.96 * math.cos(phi), 1.2 + 0.56 * math.sin(phi)))
        tube(rib, 0.018, 'dark_red')
        sphere(rib[0], 0.04, 'dark_grey')
    tube([(0, 0, 1.76), (0, 0, 1.9)], 0.03, 'dark_grey')
    sphere((0, 0, 1.92), 0.045, 'dark_grey')
    tube([(0, 0, 1.2), (0, 0, 0.35)], 0.03, 'dark_grey')
    tube([(0, 0, 0.36), (0, 0, 0.2), (0.1, 0, 0.08), (0.22, 0, 0.12), (0.25, 0, 0.24)], 0.05, 'brown')
    return {'elevation': 12}


@model('computer')
def computer():
    box((0, 0, 0.05), (1.5, 1.0, 0.08), 'light_grey', bevel=0.03, roughness=0.3)
    for row in range(4):
        for col in range(10):
            box((-0.6 + col * 0.133, -0.05 - row * 0.12, 0.1), (0.1, 0.09, 0.03), 'dark_grey', bevel=0.012)
    box((0, -0.38, 0.095), (0.4, 0.18, 0.01), 'grey', bevel=0.01)
    box((0, 0.48, 0.55), (1.5, 0.06, 0.95), 'light_grey', bevel=0.04, roughness=0.3)
    box((0, 0.44, 0.57), (1.32, 0.02, 0.78), 'navy', bevel=0.02, roughness=0.15)
    box((-0.3, 0.425, 0.66), (0.5, 0.01, 0.34), 'light_blue', bevel=0.01, emission=0.6)
    box((0.3, 0.425, 0.7), (0.4, 0.01, 0.22), 'yellow', bevel=0.01, emission=0.4)
    box((0.3, 0.425, 0.42), (0.4, 0.01, 0.16), 'teal', bevel=0.01, emission=0.4)
    return {'elevation': 30}


@model('television')
def television():
    box((0, 0, 0.78), (1.4, 0.6, 1.0), 'red', bevel=0.14, roughness=0.4)
    box((-0.15, -0.3, 0.78), (0.94, 0.04, 0.74), 'dark_grey', bevel=0.06)
    box((-0.15, -0.32, 0.78), (0.84, 0.02, 0.64), 'sky', bevel=0.04, emission=0.3)
    sphere((-0.35, -0.335, 0.55), (0.2, 0.01, 0.08), 'green')
    sphere((0.05, -0.335, 0.92), (0.08, 0.01, 0.08), 'yellow', emission=0.5)
    for z in (0.95, 0.68):
        cylinder((0.52, -0.31, z), 0.07, 0.06, 'cream', rot=(90, 0, 0))
    for side in (-1, 1):
        tube([(side * 0.45, 0, 0.3), (side * 0.52, -0.1, 0.0)], 0.04, 'dark_grey')
        tube([(side * 0.05, 0, 1.25), (side * 0.32, 0, 1.75)], 0.018, 'dark_grey')
        sphere((side * 0.33, 0, 1.77), 0.045, 'dark_grey')
    sphere((0, 0, 1.27), (0.14, 0.12, 0.06), 'dark_grey')
    return {'azimuth': -20}


@model('bed')
def bed():
    box((0, 0, 0.3), (1.0, 1.7, 0.22), 'light_brown', bevel=0.05)
    box((0, 0, 0.48), (0.94, 1.62, 0.16), 'white', bevel=0.07)
    box((0, 0.05, 0.6), (0.98, 1.2, 0.1), 'blue', bevel=0.05)
    box((0, -0.62, 0.66), (0.62, 0.28, 0.16), 'white', bevel=0.08)
    box((0, -0.9, 0.62), (1.08, 0.1, 0.9), 'brown', bevel=0.05)
    box((0, 0.88, 0.48), (1.08, 0.1, 0.62), 'brown', bevel=0.05)
    for x in (-0.45, 0.45):
        for y in (-0.8, 0.8):
            cylinder((x, y, 0.1), 0.05, 0.2, 'dark_brown')
    for x in (-0.24, 0.24):
        for y in (-0.1, 0.3):
            sphere((x, y, 0.66), (0.08, 0.08, 0.02), 'light_blue')
    return {'azimuth': -48, 'elevation': 26}


@model('backpack')
def backpack():
    body = Blob((0, 0.05, 0.62), (0.52, 0.32, 0.6), 'red', taper=(1.0, 0.85))
    Blob(body.front(0, -0.25, -0.08), (0.36, 0.14, 0.24), 'dark_red')
    tube([body.front(-0.3, 0.2, 0.01), body.front(0, 0.32, 0.03), body.front(0.3, 0.2, 0.01)], 0.03, 'gold')
    tube([(-0.2, 0.05, 1.2), (0, 0.05, 1.38), (0.2, 0.05, 1.2)], 0.05, 'dark_red')
    sphere(body.front(0, -0.12, 0.06), 0.05, 'gold')
    return {'azimuth': -22}


@model('key')
def key():
    torus((-0.55, 0, 0.6), 0.3, 0.09, 'gold', rot=(90, 0, 0), roughness=0.25)
    tube([(-0.25, 0, 0.6), (0.85, 0, 0.6)], 0.07, 'gold', roughness=0.25)
    for x, h in ((0.55, 0.22), (0.75, 0.3)):
        box((x, 0, 0.6 - h / 2), (0.1, 0.12, h), 'gold', bevel=0.03, roughness=0.25)
    return {'azimuth': -12, 'elevation': 8, 'floor': False}


@model('bowl')
def bowl():
    cup = sphere((0, 0, 0.62), (0.75, 0.75, 0.6), 'blue', roughness=0.25)
    subtract(cup, cutter(box((0, 0, 1.0), (2.0, 2.0, 0.8), 'blue')))
    inside = sphere((0, 0, 0.62), (0.68, 0.68, 0.53), 'blue')
    subtract(cup, cutter(inside))
    cylinder((0, 0, 0.5), 0.66, 0.06, 'cream', bevel=0.02)
    cylinder((0, 0, 0.02), 0.3, 0.06, 'blue', bevel=0.02)
    for index in range(6):
        angle = index * 1.1
        sphere((math.cos(angle) * 0.35, math.sin(angle) * 0.35, 0.54), (0.08, 0.08, 0.03), 'gold')
    return {'elevation': 30}


@model('slide')
def slide():
    for x in (-0.35, -0.05):
        tube([(x, 0.6, 0.0), (x, 0.6, 1.5)], 0.04, 'blue')
    for z in (0.3, 0.6, 0.9, 1.2):
        tube([(-0.35, 0.6, z), (-0.05, 0.6, z)], 0.03, 'blue')
    box((-0.2, 0.42, 1.45), (0.4, 0.4, 0.06), 'yellow', bevel=0.02)
    extrude([(0.0, 1.5), (0.1, 1.5), (1.2, 0.15), (1.3, 0.1), (1.3, 0.0), (1.1, 0.0), (0.0, 1.38)], 0.4, 'red', loc=(-0.2, 0.42, 0), rot=(90, 0, 0))
    for side in (-1, 1):
        extrude([(0.0, 1.62), (0.1, 1.62), (1.3, 0.22), (1.3, 0.1), (0.0, 1.5)], 0.04, 'dark_red', loc=(-0.2, 0.42 + side * 0.2, 0), rot=(90, 0, 0))
    return {'azimuth': -35}


@model('pyjamas')
def pyjamas():
    shirt = [(-0.6, 1.6), (-0.15, 1.7), (0.0, 1.6), (0.15, 1.7), (0.6, 1.6), (0.95, 1.2), (0.75, 1.05), (0.5, 1.25), (0.5, 0.7), (-0.5, 0.7), (-0.5, 1.25), (-0.75, 1.05), (-0.95, 1.2)]
    extrude(shirt, 0.12, 'light_blue', loc=(0, 0.06, 0), bevel=0.05)
    pants = [(-0.45, 0.68), (0.45, 0.68), (0.5, -0.4), (0.12, -0.4), (0.0, 0.3), (-0.12, -0.4), (-0.5, -0.4)]
    extrude(pants, 0.12, 'blue', loc=(0, 0.08, 0.0), bevel=0.05)
    for x, z in ((-0.3, 1.4), (0.25, 1.05), (-0.15, 0.85), (0.3, 1.45), (0.2, 0.3), (-0.3, 0.05)):
        sphere((x, -0.09, z), (0.07, 0.03, 0.07), 'yellow', emission=0.2)
    for z in (1.45, 1.2, 0.95):
        sphere((0, -0.09, z), (0.035, 0.03, 0.035), 'white')
    return {'azimuth': -8, 'elevation': 6, 'floor': False}


@model('accordion')
def accordion():
    for x in (-0.7, 0.7):
        box((x, 0, 0.7), (0.3, 0.6, 1.0), 'red', bevel=0.06)
    for index in range(9):
        x = -0.48 + index * 0.12
        box((x, 0, 0.7), (0.07, 0.56, 0.92), 'white' if index % 2 else 'dark_grey', bevel=0.02)
    for row in range(5):
        for col in range(2):
            sphere((-0.76 + col * 0.12, -0.31, 0.38 + row * 0.15), (0.04, 0.02, 0.04), 'white')
    for row in range(6):
        box((0.7, -0.31, 0.32 + row * 0.13), (0.2, 0.02, 0.07), 'white', bevel=0.01)
    tube([(-0.7, 0.32, 1.2), (0, 0.32, 1.4), (0.7, 0.32, 1.2)], 0.04, 'dark_brown')
    return {'azimuth': -16}


@model('vacuum')
def vacuum():
    body = Blob((-0.35, 0.1, 0.38), (0.45, 0.38, 0.34), 'purple')
    for side in (-1, 1):
        cylinder((-0.35 + side * 0.3, -0.28, 0.12), 0.12, 0.08, 'dark_grey', rot=(90, 0, 0))
    sphere(body.front(-0.15, 0.08, -0.02), (0.16, 0.05, 0.12), 'light_grey')
    tube([(-0.05, -0.1, 0.5), (0.25, -0.35, 0.75), (0.5, -0.3, 1.05), (0.65, -0.2, 1.2)], 0.06, 'dark_grey')
    tube([(0.65, -0.2, 1.2), (0.75, -0.15, 0.1)], 0.045, 'light_grey')
    box((0.75, -0.2, 0.06), (0.55, 0.22, 0.1), 'purple', bevel=0.04)
    tube([(-0.6, 0.1, 0.72), (-0.35, 0.1, 0.82), (-0.1, 0.1, 0.72)], 0.04, 'dark_grey')
    return {'azimuth': -20}


@model('harmonica')
def harmonica():
    box((0, 0, 0.42), (1.7, 0.42, 0.14), 'light_grey', bevel=0.05, roughness=0.2)
    box((0, 0, 0.12), (1.7, 0.42, 0.14), 'light_grey', bevel=0.05, roughness=0.2)
    box((0, 0, 0.27), (1.6, 0.38, 0.18), 'blue', bevel=0.03)
    for index in range(10):
        box((-0.68 + index * 0.151, -0.19, 0.27), (0.09, 0.02, 0.1), 'black', bevel=0.01)
    for x in (-0.6, -0.2, 0.2, 0.6):
        sphere((x, 0, 0.5), (0.03, 0.03, 0.01), 'grey')
    return {'azimuth': -20, 'elevation': 26}


@model('aquarium')
def aquarium():
    box((0, 0, 0.62), (1.5, 0.8, 1.1), 'light_blue', bevel=0.04, roughness=0.05, alpha=0.35)
    box((0, 0, 0.54), (1.42, 0.72, 0.9), 'sky', bevel=0.02, alpha=0.55)
    box((0, 0, 0.1), (1.42, 0.72, 0.12), 'tan', bevel=0.02)
    box((0, 0, 1.2), (1.56, 0.86, 0.06), 'teal', bevel=0.02)
    box((0, 0, 0.04), (1.56, 0.86, 0.08), 'teal', bevel=0.02)
    for x, h in ((-0.55, 0.6), (-0.42, 0.45), (0.5, 0.55)):
        tube([(x, 0.15, 0.15), (x + 0.06, 0.15, 0.15 + h / 2), (x - 0.03, 0.15, 0.15 + h)], 0.04, 'green')
    for x, z, color, flip in ((-0.1, 0.65, 'orange', 1), (0.3, 0.42, 'yellow', -1)):
        Blob((x, -0.05, z), (0.16, 0.06, 0.11), color)
        cone((x + flip * 0.2, -0.05, z), 0.09, 0.0, 0.12, color, rot=(0, flip * -90, 0))
        eye((x - flip * 0.08, -0.12, z + 0.03), 0.025)
    for x, z in ((-0.2, 0.9), (-0.15, 1.02), (0.4, 0.75)):
        sphere((x, -0.05, z), 0.03, 'white', alpha=0.6)
    return {'azimuth': -22, 'elevation': 14}
