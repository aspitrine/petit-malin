"""Fruits, vegetables and treats."""

import math

from toybox import Blob, box, cone, cylinder, extrude, smooth_outline, sphere, torus, tube

from .registry import model


def leaf(loc, length, color='green', rot=(0, 0, 0)):
    return Blob(loc, (length, length * 0.18, length * 0.45), color, rot=rot)


def stem(base, height=0.22, color='dark_brown', bend=0.06):
    x, y, z = base
    tube([(x, y, z - 0.05), (x + bend * 0.3, y, z + height * 0.6), (x + bend, y, z + height)], 0.04, color)
    return (x + bend, y, z + height)


@model('apple')
def apple():
    Blob((0, 0, 0.62), (0.66, 0.62, 0.6), 'red', taper=(0.88, 1.0), roughness=0.3)
    sphere((0, 0, 1.2), (0.16, 0.16, 0.07), 'dark_red')
    top = stem((0, 0, 1.12))
    leaf((top[0] + 0.2, 0, top[2] - 0.02), 0.24, rot=(0, -25, 0))


@model('banana')
def banana():
    points = [(-0.78, 0, 0.95), (-0.55, 0, 0.45), (-0.05, 0, 0.2), (0.5, 0, 0.42), (0.75, 0, 0.88)]
    tube(points, 0.17, 'yellow', roughness=0.4)
    tube([(-0.62, 0.22, 0.98), (-0.42, 0.22, 0.52), (0.0, 0.22, 0.32), (0.45, 0.22, 0.5), (0.62, 0.22, 0.9)], 0.15, 'gold')
    sphere((-0.8, 0, 1.0), (0.08, 0.08, 0.09), 'dark_brown')
    tube([(0.75, 0, 0.88), (0.8, 0, 1.05), (0.76, 0, 1.15)], 0.07, 'light_green')
    sphere((0.76, 0, 1.17), 0.07, 'dark_brown')
    return {'elevation': 14}


@model('strawberry')
def strawberry():
    berry = Blob((0, 0, 0.62), (0.52, 0.5, 0.6), 'red', taper=(0.35, 1.0), roughness=0.3)
    for lat in (-35, -5, 25):
        for lon in range(-80, 81, 32):
            offset = 16 if lat == -5 else 0
            sphere(berry.point(lon + offset, lat, -0.005), (0.035, 0.02, 0.05), 'light_yellow')
    for index in range(6):
        angle = math.radians(index * 60 + 30)
        leaf((math.cos(angle) * 0.24, math.sin(angle) * 0.24, 1.18), 0.22, rot=(0, -15, math.degrees(angle)))
    stem((0, 0, 1.2), 0.18, 'dark_green', bend=0.03)


@model('orange')
def orange():
    fruit = Blob((0, 0, 0.62), (0.64, 0.62, 0.6), 'orange', roughness=0.6)
    for lon in range(-90, 91, 30):
        for lat in (-30, 0, 30):
            sphere(fruit.point(lon + lat * 0.3, lat, -0.008), 0.018, 'gold')
    sphere((0, 0, 1.2), (0.07, 0.07, 0.04), 'dark_green')
    leaf((0.22, 0, 1.25), 0.25, rot=(0, -20, 0))
    leaf((-0.17, 0.05, 1.24), 0.18, 'dark_green', rot=(0, 25, 10))


@model('pineapple')
def pineapple():
    body = Blob((0, 0, 0.6), (0.48, 0.46, 0.6), 'gold')
    for lat in range(-55, 61, 22):
        shift = 0 if (lat + 55) // 22 % 2 == 0 else 15
        for lon in range(-165 + shift, 180, 30):
            sphere(body.point(lon, lat, -0.01), 0.05, 'light_brown')
    for index in range(8):
        angle = index * 45
        lean = 20 if index % 2 else 35
        Blob((0, 0, 1.38), (0.08, 0.04, 0.42), 'green' if index % 2 else 'dark_green', rot=(lean, 0, angle))
    Blob((0, 0, 1.45), (0.07, 0.04, 0.5), 'green')


@model('grapes')
def grapes():
    rows = ((1.15, (-0.36, -0.12, 0.12, 0.36)), (0.87, (-0.24, 0.0, 0.24)), (0.6, (-0.12, 0.12)), (0.35, (0.0,)))
    for z, xs in rows:
        for x in xs:
            sphere((x, 0, z), 0.16, 'purple', roughness=0.25)
            sphere((x + 0.12, 0.14, z + 0.1), 0.15, '#6E3FB8', roughness=0.25)
    tube([(0, 0.05, 1.25), (0.02, 0.05, 1.45), (0.1, 0.05, 1.55)], 0.04, 'dark_brown')
    leaf((0.3, 0.1, 1.48), 0.3, rot=(0, -20, 0))
    return {'elevation': 10}


@model('pear')
def pear():
    Blob((0, 0, 0.75), (0.55, 0.52, 0.75), 'light_green', taper=(1.0, 0.42), roughness=0.4)
    sphere((0.18, -0.4, 0.55), (0.08, 0.03, 0.06), 'pink', roughness=0.8)
    top = stem((0, 0, 1.45), 0.2)
    leaf((top[0] + 0.2, 0, top[2] - 0.05), 0.22, rot=(0, -30, 0))


@model('cherries')
def cherries():
    sphere((-0.32, 0, 0.32), 0.32, 'red', roughness=0.2)
    sphere((0.34, 0.08, 0.34), 0.32, 'dark_red', roughness=0.2)
    tube([(-0.3, 0, 0.6), (-0.2, 0, 1.0), (0.02, 0.04, 1.3)], 0.03, 'green')
    tube([(0.33, 0.08, 0.62), (0.25, 0.06, 1.0), (0.02, 0.04, 1.3)], 0.03, 'green')
    leaf((0.25, 0.04, 1.38), 0.28, rot=(0, -25, 0))


@model('carrot')
def carrot():
    root = Blob((0, 0, 0.78), (0.3, 0.3, 0.78), 'orange', taper=(0.12, 1.0))
    for z in (0.4, 0.75, 1.05):
        height = (z - root.center.z) / root.radii.z
        radius = root.radii.x * root._scale(height) * math.sqrt(max(0.0, 1 - height * height))
        torus((0, 0, z), radius * 0.98, 0.018, '#D9741E')
    for angle, lean in ((-25, 0), (0, 0), (25, 0)):
        Blob((math.sin(math.radians(angle)) * 0.12, 0, 1.75), (0.08, 0.04, 0.32), 'green', rot=(0, angle, 0))


@model('tomato')
def tomato():
    Blob((0, 0, 0.5), (0.62, 0.58, 0.5), 'red', roughness=0.25)
    for index in range(5):
        angle = math.radians(index * 72 + 90)
        leaf((math.cos(angle) * 0.17, math.sin(angle) * 0.17, 0.99), 0.17, 'dark_green', rot=(0, -10, math.degrees(angle)))
    stem((0, 0, 1.0), 0.14, 'dark_green', bend=0.02)


@model('pizza')
def pizza():
    tip, left, right = (0, -0.95), (-0.68, 0.48), (0.68, 0.48)
    outline = [tip, right, (0.38, 0.58), (0.0, 0.62), (-0.38, 0.58), left]
    extrude(outline, 0.12, 'light_brown', loc=(0, 0, 0.06), rot=(0, 0, 0), bevel=0.03)
    extrude([(x * 0.9, y * 0.9 - 0.03) for x, y in outline], 0.04, 'light_yellow', loc=(0, 0, 0.13), rot=(0, 0, 0), bevel=0.02)
    tube([(-0.7, 0.5, 0.16), (0, 0.62, 0.18), (0.7, 0.5, 0.16)], 0.1, 'light_brown')
    for x, y in ((0.0, -0.4), (-0.25, 0.15), (0.27, 0.2), (0.05, 0.38)):
        cylinder((x, y, 0.17), 0.12, 0.03, 'red', bevel=0.012)
    for x, y in ((-0.08, -0.08), (0.18, -0.15)):
        Blob((x, y, 0.17), (0.07, 0.04, 0.02), 'green', rot=(0, 0, 40))
    return {'elevation': 42}


@model('cake')
def cake():
    cylinder((0, 0, 0.22), 0.72, 0.44, 'pink', bevel=0.05)
    cylinder((0, 0, 0.47), 0.73, 0.07, 'cream', bevel=0.03)
    cylinder((0, 0, 0.7), 0.72, 0.4, 'pink', bevel=0.05)
    cylinder((0, 0, 0.92), 0.75, 0.08, 'white', bevel=0.04)
    for index in range(14):
        angle = math.radians(index * 360 / 14)
        x, y = math.sin(angle) * 0.74, -math.cos(angle) * 0.74
        sphere((x, y, 0.84 - (index % 2) * 0.05), (0.07, 0.07, 0.11 + (index % 2) * 0.05), 'white')
    sphere((0, 0, 1.08), 0.13, 'red', roughness=0.2)
    tube([(0, 0, 1.18), (0.05, 0, 1.3)], 0.015, 'green')
    for x in (-0.38, 0.38):
        cylinder((x, 0.05, 1.12), 0.04, 0.32, 'light_blue')
        Blob((x, 0.05, 1.36), (0.04, 0.04, 0.07), 'light_yellow', emission=2.0)
    return {'elevation': 18}


@model('chocolate')
def chocolate():
    box((0, 0, 0.75), (0.9, 0.12, 1.3), 'dark_brown', bevel=0.03, roughness=0.35)
    for x in (-0.29, 0.0, 0.29):
        for z in (0.88, 1.18):
            box((x, -0.07, z), (0.25, 0.04, 0.25), 'dark_brown', bevel=0.04, roughness=0.3)
    box((0, 0, 0.38), (0.98, 0.2, 0.72), 'red', bevel=0.03, roughness=0.4)
    box((0, 0, 0.62), (0.99, 0.21, 0.08), 'gold', bevel=0.02, roughness=0.25)
    box((0, -0.105, 0.3), (0.5, 0.01, 0.22), 'cream', bevel=0.02)
    return {'azimuth': -18}


@model('walnut')
def walnut():
    shell = Blob((0, 0, 0.58), (0.6, 0.52, 0.58), 'light_brown', taper=(0.85, 1.0), roughness=0.85)
    torus((0, 0, 0.58), 0.57, 0.035, 'brown', rot=(0, 90, 0))
    for lon in (-70, -40, -15, 15, 40, 70):
        points = [shell.point(lon + math.sin(lat / 9) * 7, lat, -0.01) for lat in range(-60, 61, 12)]
        tube(points, 0.022, 'brown')
    cone((0, 0, 1.18), 0.07, 0.0, 0.12, 'brown')
    return {'azimuth': -12}


@model('apricot')
def apricot():
    fruit = Blob((0, 0, 0.6), (0.62, 0.58, 0.58), 'orange', roughness=0.5)
    tube([fruit.point(0, 85, -0.02), fruit.point(10, 40, -0.02), fruit.point(0, 0, -0.02), fruit.point(-5, -40, -0.02)], 0.02, 'gold')
    top = stem((0, 0, 1.15), 0.16)
    leaf((top[0] + 0.2, 0, top[2]), 0.26, rot=(0, -30, 0))
    return {'elevation': 12}


@model('broccoli')
def broccoli():
    tube([(0, 0, 0.0), (0, 0, 0.6)], 0.18, 'light_green')
    for side in (-1, 1):
        tube([(0, 0, 0.45), (side * 0.25, 0, 0.75)], 0.09, 'light_green')
    for x, y, z, r in ((0, 0, 1.0, 0.32), (-0.35, 0.05, 0.85, 0.26), (0.35, 0.05, 0.85, 0.26), (-0.18, -0.2, 0.75, 0.24), (0.2, -0.2, 0.78, 0.24), (0, 0.25, 0.8, 0.25)):
        floret = Blob((x, y, z), (r, r, r * 0.85), 'green', roughness=0.85)
        for lon in range(-60, 61, 30):
            for lat in (10, 45):
                sphere(floret.point(lon, lat, -0.03), r * 0.28, 'dark_green', roughness=0.9)
    return {'elevation': 18}


@model('macaroni')
def macaroni():
    cylinder((0, 0, 0.06), 0.8, 0.1, 'white', bevel=0.04, roughness=0.3)
    for index in range(14):
        angle = index * 2.4
        radius = 0.15 + (index % 5) * 0.11
        x, y = math.cos(angle) * radius, math.sin(angle) * radius
        z = 0.2 + (index // 5) * 0.14
        start = math.radians(index * 47)
        points = [(x + math.cos(start + t * 0.5) * 0.14, y + math.sin(start + t * 0.5) * 0.14, z) for t in range(5)]
        tube(points, 0.07, 'yellow', roughness=0.5)
    return {'elevation': 34}
