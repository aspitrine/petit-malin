"""Toy vehicles. They drive towards -X, so the 3/4 camera sees their front and left side."""

from toybox import Blob, box, cone, cylinder, extrude, sphere, torus, tube

from .registry import model


def wheel(loc, radius, width=0.2, tyre='black', hub='light_grey'):
    x, y, z = loc
    cylinder((x, y, z), radius, width, tyre, rot=(90, 0, 0), bevel=radius * 0.3, roughness=0.8)
    side = -1 if y < 0 else 1
    cylinder((x, y + side * width * 0.06, z), radius * 0.5, width * 1.02, hub, rot=(90, 0, 0), bevel=0.02, roughness=0.3)


def window(loc, size, color='light_blue'):
    return box(loc, size, color, bevel=min(size) * 0.45, roughness=0.15)


@model('car')
def car():
    box((0, 0, 0.5), (1.9, 0.95, 0.5), 'red', bevel=0.16, roughness=0.35)
    box((0.12, 0, 0.92), (1.0, 0.85, 0.5), 'red', bevel=0.16, roughness=0.35)
    window((-0.12, -0.43, 0.94), (0.38, 0.02, 0.3))
    window((0.38, -0.43, 0.94), (0.38, 0.02, 0.3))
    window((-0.39, 0, 0.94), (0.02, 0.68, 0.3))
    for x in (-0.6, 0.62):
        for y in (-0.44, 0.44):
            wheel((x, y, 0.26), 0.26)
    for y in (-0.3, 0.3):
        sphere((-0.94, y, 0.56), (0.05, 0.1, 0.08), 'light_yellow', emission=1.2)
    box((-0.97, 0, 0.36), (0.06, 0.9, 0.1), 'light_grey', bevel=0.03)


@model('bus')
def bus():
    box((0, 0, 0.78), (2.5, 1.0, 1.15), 'yellow', bevel=0.16)
    for index in range(4):
        window((-0.55 + index * 0.48, -0.5, 1.0), (0.38, 0.02, 0.34))
    window((-1.25, 0, 1.0), (0.02, 0.84, 0.38))
    box((-0.95, -0.5, 0.6), (0.3, 0.02, 0.62), 'light_blue', bevel=0.03, roughness=0.15)
    box((0, -0.505, 0.6), (2.4, 0.02, 0.07), 'dark_red', bevel=0.01)
    for x in (-0.75, 0.75):
        for y in (-0.47, 0.47):
            wheel((x, y, 0.26), 0.26)
    for y in (-0.32, 0.32):
        sphere((-1.25, y, 0.4), (0.05, 0.09, 0.08), 'white', emission=1.0)
    return {'azimuth': -28}


@model('bike')
def bike():
    rear, front = (0.62, 0, 0.42), (-0.62, 0, 0.42)
    for center in (rear, front):
        torus(center, 0.38, 0.05, 'black', rot=(90, 0, 0), roughness=0.8)
        sphere(center, 0.06, 'light_grey')
        for angle in (0, 60, 120):
            box(center, (0.02, 0.02, 0.72), 'light_grey', rot=(0, angle, 0), bevel=0.005)
    crank, seat, head = (0.0, 0, 0.42), (0.22, 0, 0.95), (-0.42, 0, 0.98)
    for a, b in ((rear, crank), (rear, seat), (crank, seat), (crank, head), (seat, head), (head, front)):
        tube([a, b], 0.04, 'teal')
    Blob((0.25, 0, 1.03), (0.18, 0.08, 0.05), 'dark_grey')
    tube([head, (-0.38, 0, 1.18)], 0.035, 'teal')
    tube([(-0.38, -0.25, 1.2), (-0.38, 0, 1.18), (-0.38, 0.25, 1.2)], 0.03, 'dark_grey')
    for y in (-0.27, 0.27):
        sphere((-0.38, y, 1.2), (0.05, 0.07, 0.05), 'red')
    cylinder(crank, 0.1, 0.06, 'dark_grey', rot=(90, 0, 0))
    box((0.0, -0.16, 0.28), (0.14, 0.08, 0.04), 'dark_grey', bevel=0.01)
    return {'azimuth': -12, 'elevation': 10}


@model('plane')
def plane():
    Blob((0, 0, 1.0), (1.05, 0.3, 0.3), 'white', taper=(1, 1))
    sphere((-1.0, 0, 1.0), 0.2, 'red')
    box((-1.2, 0, 1.0), (0.04, 0.08, 0.55), 'dark_grey', bevel=0.02)
    box((-0.05, 0, 0.92), (0.45, 2.2, 0.07), 'blue', bevel=0.03)
    box((0.85, 0, 1.08), (0.28, 0.8, 0.05), 'blue', bevel=0.02)
    extrude([(0.6, 0.0), (1.05, 0.0), (1.05, 0.45), (0.9, 0.45)], 0.06, 'red', loc=(0, 0, 1.08))
    for x in (-0.5, -0.25, 0.0, 0.25):
        sphere((x, -0.27, 1.07), (0.07, 0.04, 0.07), 'light_blue', roughness=0.1)
    return {'azimuth': -30, 'elevation': 20, 'floor': False}


@model('boat')
def boat():
    hull = [(-1.0, 0.45), (1.0, 0.45), (0.75, 0.0), (-0.7, 0.0)]
    extrude(hull, 0.75, 'red', loc=(0, 0, 0.0), bevel=0.06)
    box((0, -0.38, 0.33), (1.9, 0.02, 0.07), 'white', bevel=0.01)
    box((0.35, 0, 0.6), (0.6, 0.5, 0.3), 'white', bevel=0.06)
    for x in (0.2, 0.5):
        window((x, -0.25, 0.62), (0.14, 0.02, 0.12))
    tube([(-0.15, 0, 0.45), (-0.15, 0, 1.9)], 0.035, 'brown')
    extrude([(0.0, 0.0), (0.0, 1.25), (0.85, 0.0)], 0.04, 'white', loc=(-0.1, 0, 0.62), bevel=0.02)
    extrude([(0.0, 0.0), (0.0, 1.0), (-0.65, 0.0)], 0.04, 'cream', loc=(-0.2, 0, 0.7), bevel=0.02)
    extrude([(0, 0), (0.25, -0.08), (0, -0.16)], 0.02, 'blue', loc=(-0.15, 0, 1.92), bevel=0.01)
    for x in (-0.8, -0.25, 0.3, 0.85):
        Blob((x, -0.25, 0.04), (0.32, 0.25, 0.08), 'light_blue', roughness=0.2)
    return {'floor': False}


@model('rocket')
def rocket():
    cylinder((0, 0, 1.0), 0.4, 1.2, 'white', bevel=0.08)
    cone((0, 0, 1.88), 0.4, 0.0, 0.62, 'red', bevel=0.05)
    sphere((0, 0, 2.19), 0.05, 'red')
    torus((0, -0.36, 1.25), 0.15, 0.04, 'light_grey', rot=(90, 0, 0))
    sphere((0, -0.33, 1.25), (0.15, 0.08, 0.15), 'light_blue', roughness=0.1)
    torus((0, 0, 0.62), 0.4, 0.04, 'red')
    for angle in (0, 120, 240):
        extrude([(0, 0), (0.42, -0.2), (0.42, 0.25), (0, 0.55)], 0.06, 'red', loc=(0, 0, 0.42), rot=(90, 0, angle - 60))
    cone((0, 0, 0.18), 0.28, 0.12, 0.36, 'dark_grey', rot=(180, 0, 0))
    Blob((0, 0, -0.18), (0.22, 0.22, 0.38), 'orange', taper=(0.1, 1.0), emission=1.5)
    Blob((0, -0.02, -0.08), (0.12, 0.12, 0.24), 'light_yellow', taper=(0.1, 1.0), emission=2.0)
    return {'azimuth': -18, 'elevation': 8, 'floor': False}


@model('helicopter')
def helicopter():
    body = Blob((0, 0, 0.82), (0.62, 0.48, 0.48), 'blue', roughness=0.35)
    Blob(body.front(-0.2, 0.1, -0.12), (0.34, 0.22, 0.26), 'light_blue', roughness=0.1)
    tube([(0.5, 0, 0.9), (1.2, 0, 1.0), (1.45, 0, 1.12)], 0.08, 'blue')
    extrude([(0, 0), (0.15, 0.32), (0.25, 0.32), (0.2, 0)], 0.05, 'red', loc=(1.32, 0, 1.06))
    cylinder((1.45, -0.06, 1.32), 0.18, 0.03, 'dark_grey', rot=(90, 0, 0))
    cylinder((0, 0, 1.38), 0.06, 0.14, 'dark_grey')
    box((0, 0, 1.46), (2.3, 0.14, 0.03), 'dark_grey', rot=(0, 0, 25), bevel=0.012)
    box((0, 0, 1.46), (2.3, 0.14, 0.03), 'dark_grey', rot=(0, 0, -65), bevel=0.012)
    for y in (-0.36, 0.36):
        tube([(-0.6, y, 0.12), (-0.5, y, 0.05), (0.5, y, 0.05)], 0.035, 'dark_grey')
        for x in (-0.25, 0.25):
            tube([(x, y, 0.05), (x, y * 0.8, 0.4)], 0.03, 'dark_grey')
    return {'azimuth': -22, 'elevation': 16}


@model('train')
def train():
    box((0, 0, 0.38), (2.0, 0.8, 0.22), 'dark_grey', bevel=0.06)
    cylinder((-0.35, 0, 0.82), 0.4, 1.2, 'blue', rot=(0, 90, 0), bevel=0.06, roughness=0.35)
    for x in (-0.65, -0.1):
        torus((x, 0, 0.82), 0.41, 0.035, 'gold', rot=(0, 90, 0))
    box((0.62, 0, 1.0), (0.75, 0.88, 1.05), 'red', bevel=0.08)
    box((0.62, 0, 1.56), (0.95, 1.0, 0.1), 'dark_grey', bevel=0.04)
    window((0.6, -0.44, 1.15), (0.36, 0.02, 0.32))
    cylinder((-0.72, 0, 1.3), 0.12, 0.38, 'dark_grey')
    cone((-0.72, 0, 1.55), 0.14, 0.22, 0.16, 'dark_grey')
    sphere((-0.97, 0, 0.92), (0.05, 0.12, 0.12), 'light_yellow', emission=1.5)
    cone((-1.08, 0, 0.32), 0.0, 0.32, 0.25, 'red', rot=(0, -90, 0))
    for x in (-0.65, -0.15, 0.55):
        for y in (-0.42, 0.42):
            wheel((x, y, 0.25), 0.25 if x < 0.5 else 0.3, 0.12, 'red', 'gold')
    for x, z, r in ((-0.6, 1.85, 0.12), (-0.35, 2.05, 0.16), (-0.02, 2.2, 0.2)):
        sphere((x, 0, z), r, 'white', roughness=0.9)
    return {'azimuth': -26}


@model('tractor')
def tractor():
    box((-0.25, 0, 0.72), (1.15, 0.72, 0.6), 'green', bevel=0.12)
    box((0.48, 0, 1.18), (0.7, 0.85, 0.9), 'green', bevel=0.08)
    box((0.48, 0, 1.68), (0.85, 0.95, 0.08), 'dark_green', bevel=0.03)
    window((0.48, -0.43, 1.25), (0.48, 0.02, 0.5))
    window((0.12, 0, 1.25), (0.02, 0.66, 0.5))
    wheel((0.5, -0.5, 0.52), 0.52, 0.3, 'black', 'yellow')
    wheel((0.5, 0.5, 0.52), 0.52, 0.3, 'black', 'yellow')
    wheel((-0.62, -0.44, 0.3), 0.3, 0.22, 'black', 'yellow')
    wheel((-0.62, 0.44, 0.3), 0.3, 0.22, 'black', 'yellow')
    tube([(-0.45, 0, 1.0), (-0.45, 0, 1.45)], 0.05, 'dark_grey')
    for y in (-0.22, 0.22):
        sphere((-0.84, y, 0.8), (0.04, 0.08, 0.07), 'light_yellow', emission=1.2)
    return {'azimuth': -30}
