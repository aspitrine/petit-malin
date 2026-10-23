"""Chibi animals: big head on a small sitting body, facing the camera."""

import math

from mathutils import Vector

from toybox import Blob, box, cone, cylinder, eye, face, smile, sphere, tube

from .registry import model

GREY_BLUE = '#A3B4CC'


def critter(color, belly=None, head=(0.52, 0.46, 0.46), head_z=1.3, body=(0.48, 0.42, 0.5), feet=None):
    """Shared sitting body: returns (body, head) blobs to decorate."""
    torso = Blob((0, 0.05, 0.5), body, color)
    if belly:
        Blob(torso.front(0, -0.02, -0.12), (body[0] * 0.62, 0.14, body[2] * 0.66), belly)
    for side in (-1, 1):
        Blob((side * 0.24, -0.28, 0.1), (0.15, 0.18, 0.1), feet or color)
    return torso, Blob((0, -0.05, head_z), head, color)


def muzzle(head, color, dz=-0.1, radii=(0.2, 0.13, 0.13), nose='black', nose_size=0.06):
    snout = Blob(head.front(0, dz, -0.08), radii, color)
    if nose:
        sphere(snout.front(0, radii[2] * 0.45, -0.01), (nose_size * 1.3, nose_size, nose_size * 0.9), nose, roughness=0.3)
    return snout


def pointed_ears(head, color, inner='pink', spread=0.3, height=0.3, tilt=18):
    for side in (-1, 1):
        x, z = side * spread, head.center.z + head.radii.z * 0.8
        cone((x, head.center.y, z + height * 0.4), 0.16, 0.0, height, color, rot=(0, side * -tilt, 0))
        if inner:
            cone((x, head.center.y - 0.06, z + height * 0.35), 0.09, 0.0, height * 0.62, inner, rot=(0, side * -tilt, 0))


def round_ears(head, color, inner, spread=0.36, size=0.17, lift=0.82):
    for side in (-1, 1):
        x, z = side * spread, head.center.z + head.radii.z * lift
        sphere((x, head.center.y + 0.04, z), (size, size * 0.55, size), color)
        sphere((x, head.center.y - 0.02, z), (size * 0.6, size * 0.35, size * 0.6), inner)


def whiskers(snout, color='dark_grey'):
    for side in (-1, 1):
        for lift in (0.02, -0.05):
            x, y, z = snout.front(side * snout.radii.x * 0.8, lift)
            tube([(x, y, z), (x + side * 0.16, y - 0.02, z + lift * 0.6), (x + side * 0.3, y, z + lift * 1.6)], 0.008, color)


@model('cat')
def cat():
    torso, head = critter('orange', belly='cream')
    pointed_ears(head, 'orange')
    snout = muzzle(head, 'cream', radii=(0.18, 0.1, 0.11), nose='pink', nose_size=0.045)
    whiskers(snout)
    face(head, mouth=False)
    tube([(0.42, 0.25, 0.2), (0.72, 0.2, 0.3), (0.78, -0.05, 0.62), (0.62, -0.15, 0.78)], 0.085, 'orange')
    for z in (1.62, 1.68):
        box((0, head.center.y - 0.1, z), (0.04, 0.02, 0.03), 'dark_red', bevel=0.01)


@model('dog')
def dog():
    torso, head = critter('light_brown', belly='cream')
    for side in (-1, 1):
        Blob((side * 0.5, head.center.y + 0.02, head.center.z - 0.05), (0.13, 0.12, 0.3), 'dark_brown', rot=(0, side * 18, 0))
    sphere((0.18, head.front(0.18, 0.2)[1] + 0.02, head.center.z + 0.2), (0.14, 0.05, 0.12), 'brown')
    snout = muzzle(head, 'cream', radii=(0.21, 0.14, 0.14), nose_size=0.07)
    sphere(snout.front(0, -0.11, -0.01), (0.06, 0.03, 0.07), 'pink')
    face(head, mouth=False)
    tube([(0.35, 0.35, 0.35), (0.6, 0.45, 0.6), (0.68, 0.4, 0.85)], 0.07, 'light_brown')


@model('horse')
def horse():
    torso, head = critter('brown', belly='light_brown', head=(0.4, 0.4, 0.5), head_z=1.4, feet='dark_brown')
    snout = Blob(head.front(0, -0.3, -0.12), (0.3, 0.22, 0.2), 'tan')
    for side in (-1, 1):
        sphere(snout.front(side * 0.1, 0.0, -0.01), (0.04, 0.02, 0.03), 'dark_brown')
        cone((side * 0.2, -0.05, 1.95), 0.09, 0.0, 0.22, 'brown', rot=(0, side * -12, 0))
    face(head, eye_dx=0.17, eye_dz=0.12, mouth=False)
    for index, z in enumerate((1.95, 1.8, 1.62, 1.42, 1.2)):
        sphere((0, 0.1 + index * 0.08, z), (0.11, 0.14, 0.13), 'dark_brown')
    sphere((0, -0.33, 1.83), (0.1, 0.08, 0.1), 'dark_brown')
    tube([(0.3, 0.42, 0.45), (0.55, 0.55, 0.4), (0.62, 0.55, 0.1)], 0.08, 'dark_brown')


@model('rabbit')
def rabbit():
    torso, head = critter('white', belly='cream', feet='light_pink')
    for side in (-1, 1):
        Blob((side * 0.17, head.center.y + 0.05, 1.95), (0.12, 0.07, 0.38), 'white', rot=(0, side * -10, 0))
        Blob((side * 0.17, head.center.y - 0.01, 1.95), (0.07, 0.04, 0.29), 'light_pink', rot=(0, side * -10, 0))
    snout = muzzle(head, 'white', radii=(0.16, 0.1, 0.1), nose='pink', nose_size=0.045)
    for side in (-1, 1):
        box((side * 0.03, snout.front(0, -0.08)[1] - 0.01, snout.center.z - 0.1), (0.05, 0.03, 0.08), 'white', bevel=0.012)
    whiskers(snout, 'grey')
    face(head, mouth=False)
    sphere((0, 0.48, 0.3), 0.14, 'white')


@model('wolf')
def wolf():
    torso, head = critter('grey', belly='white')
    pointed_ears(head, 'grey', inner='dark_grey', height=0.36, tilt=12)
    snout = muzzle(head, 'white', radii=(0.2, 0.22, 0.13), nose_size=0.065)
    face(head, mouth=False, blush=False)
    for side in (-1, 1):
        x, y, z = head.front(side * 0.17, 0.17, 0.0)
        box((x, y, z), (0.13, 0.03, 0.035), 'dark_grey', rot=(0, side * 15, 0), bevel=0.012)
    tube([(0.4, 0.3, 0.2), (0.75, 0.3, 0.35), (0.85, 0.15, 0.7)], 0.13, 'grey')
    sphere((0.86, 0.12, 0.8), 0.13, 'white')


@model('cow')
def cow():
    torso, head = critter('white', head=(0.5, 0.44, 0.44), feet='dark_grey')
    for lon, lat, size in ((-40, 10, 0.2), (35, -25, 0.16), (70, 30, 0.18)):
        sphere(torso.point(lon, lat, -0.04), (size, size * 0.45, size * 0.8), 'black')
    sphere(head.point(-38, 40, -0.03), (0.15, 0.07, 0.12), 'black')
    snout = Blob(head.front(0, -0.17, -0.08), (0.32, 0.17, 0.17), 'light_pink')
    for side in (-1, 1):
        sphere(snout.front(side * 0.12, 0.03, -0.01), (0.045, 0.02, 0.035), 'dark_red')
        cone((side * 0.24, head.center.y, 1.74), 0.07, 0.02, 0.22, 'cream', rot=(0, side * -35, 0))
        Blob((side * 0.55, head.center.y, 1.38), (0.17, 0.06, 0.09), 'white', rot=(0, side * -15, 0))
    face(head, eye_dz=0.1, mouth=False, blush=False)
    tube([(0.35, 0.35, 0.6), (0.55, 0.45, 0.4), (0.6, 0.42, 0.18)], 0.035, 'white')
    sphere((0.6, 0.42, 0.13), 0.07, 'black')


@model('mouse')
def mouse():
    torso, head = critter('light_grey', belly='white', head=(0.46, 0.42, 0.4), head_z=1.2, feet='light_pink')
    round_ears(head, 'light_grey', 'light_pink', spread=0.4, size=0.24, lift=0.9)
    snout = Blob(head.front(0, -0.08, -0.12), (0.17, 0.18, 0.12), 'light_grey', taper=(1, 1))
    sphere(snout.front(0, 0.02, 0.02), 0.055, 'pink')
    whiskers(snout)
    face(head, eye_dx=0.15, eye_dz=0.08, mouth=False)
    tube([(0.3, 0.35, 0.12), (0.7, 0.35, 0.05), (0.85, 0.1, 0.25), (0.75, -0.05, 0.4)], 0.025, 'light_pink')


@model('hen')
def hen():
    body = Blob((0, 0.05, 0.6), (0.55, 0.5, 0.52), 'white', taper=(1.0, 0.85))
    head = Blob((0, -0.15, 1.2), (0.32, 0.3, 0.33), 'white')
    for x, z, size in ((-0.1, 1.53, 0.09), (0.0, 1.58, 0.1), (0.1, 1.53, 0.09)):
        sphere((x, -0.15, z), size, 'red')
    cone(head.front(0, -0.03, 0.06), 0.08, 0.0, 0.16, 'yellow', rot=(90, 0, 0))
    sphere(head.front(0, -0.17, 0.0), (0.05, 0.04, 0.08), 'red')
    face(head, eye_dx=0.14, eye_dz=0.08, mouth=False)
    for side in (-1, 1):
        Blob((side * 0.5, 0.05, 0.62), (0.12, 0.3, 0.26), 'cream', rot=(0, side * 12, 0))
        cylinder((side * 0.17, -0.1, 0.06), 0.03, 0.14, 'orange')
        sphere((side * 0.17, -0.2, 0.03), (0.09, 0.12, 0.03), 'orange')
    for angle in (-20, 0, 20):
        Blob((0, 0.55, 0.95), (0.08, 0.1, 0.28), 'white', rot=(-30, angle, 0))


@model('sheep')
def sheep():
    body = Blob((0, 0.05, 0.6), (0.55, 0.48, 0.48), 'white')
    for lon in range(-160, 181, 40):
        for lat in (-25, 15, 50):
            sphere(body.point(lon, lat, -0.02), 0.2, 'white', roughness=0.9)
    for side in (-1, 1):
        cylinder((side * 0.25, -0.1, 0.12), 0.07, 0.24, 'dark_grey')
    head = Blob((0, -0.42, 1.0), (0.3, 0.26, 0.34), 'tan')
    for x in (-0.12, 0.0, 0.12):
        sphere((x, -0.4, 1.3), 0.12, 'white', roughness=0.9)
    for side in (-1, 1):
        Blob((side * 0.36, -0.36, 1.08), (0.15, 0.05, 0.07), 'tan', rot=(0, side * -20, 0))
    face(head, eye_dx=0.12, eye_dz=0.04, size=0.06, mouth_dz=-0.17)
    return {'elevation': 12}


@model('turtle')
def turtle():
    shell = Blob((0, 0.05, 0.32), (0.72, 0.62, 0.48), 'dark_green')
    for lon, lat in ((0, 40), (-50, 25), (50, 25), (0, 75), (-100, 30), (100, 30)):
        sphere(shell.point(lon, lat, -0.1), 0.17, 'green')
    cylinder((0, 0.05, 0.1), 0.72, 0.1, 'light_green')
    head = Blob((0, -0.86, 0.46), (0.27, 0.27, 0.25), 'light_green')
    face(head, eye_dx=0.11, eye_dz=0.06, size=0.06)
    for side in (-1, 1):
        for y in (-0.38, 0.45):
            sphere((side * 0.55, y, 0.12), (0.17, 0.15, 0.12), 'light_green')
    return {'elevation': 22}


@model('butterfly')
def butterfly():
    from toybox import extrude, smooth_outline

    upper = smooth_outline([(0.05, 0.05), (0.35, 0.5), (0.85, 0.72), (1.0, 0.35), (0.65, -0.02)])
    lower = smooth_outline([(0.05, -0.02), (0.6, -0.08), (0.72, -0.5), (0.35, -0.68), (0.06, -0.3)])
    for side in (-1, 1):
        for outline, color, spot in ((upper, 'purple', (0.62, 0.38)), (lower, 'pink', (0.38, -0.36))):
            points = [(side * x, y) for x, y in outline]
            extrude(points, 0.05, color, loc=(0, 0.05, 1.0), rot=(90, 0, side * -18), bevel=0.02)
            x, z = spot
            cylinder((side * x * 0.95, -0.05 - x * 0.3, 1.0 + z), 0.11, 0.03, 'light_yellow', rot=(90, 0, side * -18))
    tube([(0, -0.02, 0.45), (0, -0.04, 1.0), (0, -0.02, 1.3)], 0.07, 'dark_brown')
    head = Blob((0, -0.05, 1.42), (0.13, 0.12, 0.13), 'dark_brown')
    for side in (-1, 1):
        tube([(side * 0.05, -0.05, 1.5), (side * 0.15, -0.05, 1.72), (side * 0.25, -0.03, 1.85)], 0.012, 'dark_brown')
        sphere((side * 0.25, -0.03, 1.85), 0.035, 'dark_brown')
    eye(head.front(-0.05, 0.02, -0.02), 0.03, sclera=True)
    eye(head.front(0.05, 0.02, -0.02), 0.03, sclera=True)
    return {'azimuth': -8, 'elevation': 8, 'floor': False}


@model('crocodile')
def crocodile():
    body = Blob((0.25, 0, 0.36), (0.85, 0.44, 0.34), 'green')
    snout = Blob((-0.85, 0, 0.32), (0.62, 0.32, 0.2), 'green')
    jaw = Blob((-0.75, 0, 0.18), (0.55, 0.3, 0.1), 'light_green')
    for x in (-1.25, -1.05, -0.85, -0.65):
        cone((x, -0.27, 0.22), 0.035, 0.0, 0.07, 'white', rot=(180, 0, 0))
    for side in (-1, 1):
        sphere((-0.5, side * 0.17, 0.48), 0.13, 'green')
        eye((-0.55, side * 0.17 - 0.1, 0.5), 0.065, sclera=True)
        sphere((-1.35, side * 0.09, 0.42), 0.03, 'dark_green')
    for x in (-0.15, 0.15, 0.45, 0.75):
        cone((x, 0, 0.6), 0.08, 0.0, 0.14, 'dark_green')
    for x in (-0.25, 0.65):
        for side in (-1, 1):
            cylinder((x, side * 0.36, 0.1), 0.09, 0.2, 'green')
    cone((1.35, 0, 0.3), 0.22, 0.03, 0.9, 'green', rot=(0, 90, 0))
    tube([snout.front(-0.45, -0.05), (-0.85, -0.33, 0.22), (-0.45, -0.31, 0.22)], 0.015, 'dark_green')
    return {'azimuth': -30, 'elevation': 18}


@model('ladybug')
def ladybug():
    shell = Blob((0, 0.08, 0.28), (0.62, 0.7, 0.42), 'red', roughness=0.25)
    for lon, lat in ((-38, 35), (38, 35), (-75, 12), (75, 12), (-22, 62), (22, 62), (-120, 30), (120, 30)):
        sphere(shell.point(lon, lat, -0.07), 0.12, 'black')
    box((0, 0.1, 0.62), (0.025, 1.0, 0.1), 'black', bevel=0.01)
    head = Blob((0, -0.62, 0.28), (0.32, 0.22, 0.24), 'black')
    for side in (-1, 1):
        eye(head.front(side * 0.12, 0.04, -0.03), 0.055, sclera=True)
        tube([(side * 0.1, -0.7, 0.45), (side * 0.2, -0.82, 0.68), (side * 0.3, -0.8, 0.78)], 0.015, 'black')
        sphere((side * 0.3, -0.8, 0.78), 0.04, 'black')
    return {'elevation': 28}


@model('elephant')
def elephant():
    torso, head = critter(GREY_BLUE, head=(0.5, 0.44, 0.46), feet=GREY_BLUE)
    for side in (-1, 1):
        Blob((side * 0.55, head.center.y + 0.05, head.center.z - 0.02), (0.32, 0.07, 0.4), GREY_BLUE, rot=(0, 0, side * -12))
        Blob((side * 0.55, head.center.y - 0.01, head.center.z - 0.02), (0.22, 0.05, 0.3), 'light_pink', rot=(0, 0, side * -12))
        cone((side * 0.17, -0.4, 1.02), 0.05, 0.0, 0.2, 'cream', rot=(160, 0, 0))
        for x in (side * 0.18, side * 0.3):
            sphere((x, -0.42, 0.08), 0.04, 'cream')
    x, y, z = head.front(0, -0.08, -0.05)
    tube([(x, y, z), (0, y - 0.12, z - 0.3), (0, y - 0.2, z - 0.62), (0.1, y - 0.32, z - 0.72), (0.18, y - 0.3, z - 0.6)], 0.09, GREY_BLUE)
    face(head, eye_dx=0.19, eye_dz=0.1, mouth=False)


@model('bear')
def bear():
    torso, head = critter('brown', belly='tan')
    round_ears(head, 'brown', 'tan', spread=0.36, size=0.16)
    snout = muzzle(head, 'tan', radii=(0.21, 0.14, 0.14), nose_size=0.07)
    tube([snout.front(-0.07, -0.05), snout.front(0, -0.09, 0.005), snout.front(0.07, -0.05)], 0.012, 'black')
    face(head, mouth=False)


@model('dinosaur')
def dinosaur():
    torso, head = critter('green', belly='light_green', head=(0.5, 0.5, 0.44), head_z=1.32)
    for index, (y, z) in enumerate(((0.1, 1.78), (0.32, 1.55), (0.45, 1.15), (0.48, 0.75))):
        cone((0, y, z), 0.12, 0.0, 0.22 - index * 0.02, 'orange', rot=(-25 - index * 20, 0, 0))
    tube([(0.3, 0.35, 0.25), (0.7, 0.55, 0.2), (1.0, 0.6, 0.35)], 0.13, 'green')
    for side in (-1, 1):
        tube([(side * 0.38, -0.25, 0.75), (side * 0.45, -0.38, 0.62)], 0.06, 'green')
    face(head, eye_dz=0.1)
    for side in (-1, 1):
        sphere(head.front(side * 0.08, -0.06, -0.01), 0.025, 'dark_green')


@model('pig')
def pig():
    torso, head = critter('pink', belly='light_pink')
    for side in (-1, 1):
        cone((side * 0.32, head.center.y - 0.05, 1.68), 0.15, 0.02, 0.24, 'pink', rot=(-30, side * -25, 0))
    x, y, z = head.front(0, -0.07, -0.03)
    cylinder((x, y, z), 0.15, 0.12, 'light_pink', rot=(90, 0, 0))
    for side in (-1, 1):
        sphere((side * 0.055, y - 0.06, z), (0.035, 0.02, 0.05), 'dark_red')
    face(head, eye_dz=0.12, mouth=False)
    tube([(0.35, 0.4, 0.5), (0.5, 0.55, 0.55), (0.45, 0.6, 0.7), (0.38, 0.5, 0.62)], 0.035, 'pink')


@model('frog')
def frog():
    body = Blob((0, 0.05, 0.45), (0.55, 0.45, 0.42), 'green')
    Blob(body.front(0, -0.05, -0.1), (0.36, 0.12, 0.28), 'light_green')
    head = Blob((0, -0.05, 0.98), (0.62, 0.46, 0.38), 'green')
    for side in (-1, 1):
        bump = Blob((side * 0.3, -0.08, 1.3), (0.2, 0.18, 0.18), 'green')
        eye(bump.front(0, 0.02, -0.03), 0.09, sclera=True)
        sphere((side * 0.42, -0.3, 0.06), (0.2, 0.25, 0.06), 'light_green')
        sphere((side * 0.25, -0.38, 0.12), (0.1, 0.12, 0.1), 'green')
    tube([head.front(-0.3, -0.04), head.front(0, -0.16, 0.01), head.front(0.3, -0.04)], 0.02, 'dark_green')
    for side in (-1, 1):
        sphere(head.front(side * 0.36, -0.12, -0.03), (0.08, 0.04, 0.05), 'pink', roughness=0.8)


@model('fish')
def fish():
    from toybox import extrude

    body = Blob((0, 0, 1.0), (0.62, 0.34, 0.44), 'orange', roughness=0.35)
    for x in (-0.25, 0.2):
        band = Blob((x, 0, 1.0), (0.09, 0.345, 0.42), 'white')
        band.obj.scale = (0.09, 0.345 * (1 - abs(x) * 0.6), 0.44 * (1 - abs(x) * 0.5))
    extrude([(0, 0), (0.5, 0.4), (0.4, 0), (0.5, -0.4)], 0.08, 'orange', loc=(0.5, 0, 1.0))
    extrude([(-0.2, 0), (0.0, 0.32), (0.25, 0)], 0.06, 'orange', loc=(0, 0, 1.38))
    eye(body.front(-0.38, 0.1, -0.03), 0.07, sclera=True)
    tube([body.front(-0.56, -0.08), body.front(-0.5, -0.12, 0.005)], 0.015, 'dark_red')
    for x, z, r in ((-0.85, 1.35, 0.07), (-0.95, 1.55, 0.05), (-0.82, 1.7, 0.035)):
        sphere((x, -0.1, z), r, 'sky', roughness=0.1, alpha=0.6)
    return {'azimuth': -12, 'elevation': 8, 'floor': False}


@model('owl')
def owl():
    body = Blob((0, 0.05, 0.68), (0.56, 0.5, 0.68), 'brown', taper=(1.0, 0.92))
    Blob(body.front(0, -0.25, -0.15), (0.36, 0.15, 0.36), 'tan')
    for side in (-1, 1):
        x, y, z = body.front(side * 0.21, 0.28, -0.08)
        cylinder((x, y, z), 0.21, 0.08, 'cream', rot=(90, 0, 0))
        eye((x, y - 0.06, z), 0.1)
        cone((side * 0.32, 0.05, 1.38), 0.1, 0.0, 0.24, 'dark_brown', rot=(0, side * -25, 0))
        Blob((side * 0.53, 0.08, 0.66), (0.12, 0.3, 0.36), 'dark_brown', rot=(0, side * 10, 0))
        sphere((side * 0.15, -0.35, 0.05), (0.09, 0.08, 0.05), 'orange')
    cone(body.front(0, 0.1, 0.04), 0.07, 0.0, 0.16, 'orange', rot=(110, 0, 0))
    for lon, lat in ((-15, -30), (15, -30), (0, -45)):
        tube([body.point(lon - 6, lat + 3, 0.005), body.point(lon, lat, 0.01), body.point(lon + 6, lat + 3, 0.005)], 0.012, 'light_brown')


@model('snail')
def snail():
    tube([(0.8, 0, 0.12), (0.2, 0, 0.13), (-0.42, 0, 0.17), (-0.6, 0, 0.42), (-0.6, 0, 0.6)], 0.16, 'tan')
    head = Blob((-0.6, 0, 0.68), (0.21, 0.19, 0.21), 'tan')
    for side, lean in ((-1, -0.1), (1, 0.08)):
        x = -0.6 + side * 0.08
        top = (x + lean * 1.4, -0.02, 1.12)
        tube([(x, 0, 0.82), (x + lean, -0.02, 1.0), top], 0.026, 'tan')
        sphere(top, 0.055, 'tan')
        eye((top[0], top[1] - 0.045, top[2]), 0.035)
    smile(head.front(0, -0.07, 0.0), 0.09)
    shell = Blob((0.18, 0.02, 0.62), (0.52, 0.38, 0.52), 'orange', roughness=0.35)
    spiral = []
    for step in range(40):
        angle = step * 0.3
        radius = 0.44 * (1 - step / 44)
        dx, dz = math.cos(angle) * radius, math.sin(angle) * radius
        spiral.append(shell.front(dx, dz, 0.01))
    tube(spiral, 0.03, 'dark_brown')
    return {'azimuth': -14}


@model('kangaroo')
def kangaroo():
    torso, head = critter('light_brown', belly='tan', head=(0.4, 0.38, 0.42), head_z=1.4, body=(0.44, 0.4, 0.56))
    pointed_ears(head, 'light_brown', inner='tan', spread=0.2, height=0.42, tilt=8)
    muzzle(head, 'tan', dz=-0.12, radii=(0.19, 0.16, 0.13), nose_size=0.06)
    face(head, eye_dx=0.15, eye_dz=0.08, mouth=False)
    pouch = Blob(torso.front(0, -0.2, -0.1), (0.26, 0.1, 0.16), 'tan')
    joey = Blob((0, pouch.center.y - 0.02, pouch.center.z + 0.2), (0.14, 0.12, 0.13), 'light_brown')
    face(joey, eye_dx=0.06, eye_dz=0.02, size=0.032, mouth=False, blush=False)
    for side in (-1, 1):
        tube([(side * 0.3, -0.2, 0.85), (side * 0.25, -0.38, 0.72), (side * 0.18, -0.4, 0.65)], 0.06, 'light_brown')
        Blob((side * 0.24, -0.42, 0.06), (0.13, 0.3, 0.08), 'light_brown')
    tube([(0.2, 0.35, 0.3), (0.55, 0.55, 0.12), (0.95, 0.6, 0.06)], 0.11, 'light_brown')
    return {'azimuth': -30}


@model('chameleon')
def chameleon():
    body = Blob((0.05, 0, 0.62), (0.55, 0.3, 0.36), 'green')
    Blob(body.front(0, -0.14, -0.05), (0.42, 0.12, 0.16), 'light_green')
    head = Blob((-0.6, 0, 0.74), (0.32, 0.26, 0.26), 'green', taper=(1.0, 0.8))
    cone((-0.55, 0.02, 1.0), 0.18, 0.0, 0.26, 'green', rot=(0, 30, 0))
    for index in range(6):
        x = -0.3 + index * 0.13
        cone((x, 0, 0.98 - abs(x - 0.05) * 0.18), 0.06, 0.0, 0.12, 'dark_green')
    turret = sphere((-0.66, -0.2, 0.82), 0.12, 'light_green')
    eye((-0.68, -0.3, 0.83), 0.055)
    smile(head.front(-0.12, -0.1, 0.0), 0.16)
    for x in (-0.3, 0.35):
        for side in (-1, 1):
            tube([(x, side * 0.15, 0.5), (x - 0.05, side * 0.24, 0.25), (x, side * 0.24, 0.04)], 0.06, 'green')
    tail = [(0.5, 0, 0.6)]
    for step in range(28):
        angle = math.radians(90 - step * 22)
        radius = 0.32 * (1 - step / 34)
        tail.append((0.78 + math.cos(angle) * radius, 0, 0.32 + math.sin(angle) * radius))
    tube(tail, 0.07, 'green')
    return {'azimuth': -14}


@model('hedgehog')
def hedgehog():
    body = Blob((0.1, 0.05, 0.45), (0.62, 0.5, 0.42), 'brown')
    for lat in (5, 25, 45, 65):
        for lon in range(-30, 181, 26):
            base = body.point(lon + lat * 0.4, lat, -0.04)
            out = Vector(base) - body.center
            out.normalize()
            tip = Vector(base) + out * 0.26
            direction = (tip - Vector(base))
            cone(tuple((Vector(base) + tip) / 2), 0.07, 0.0, 0.26, 'dark_brown', rot=tuple(math.degrees(a) for a in direction.to_track_quat('Z', 'Y').to_euler()))
    snout = Blob((-0.5, -0.18, 0.4), (0.3, 0.3, 0.26), 'tan', taper=(1.0, 0.9))
    sphere(snout.front(-0.02, -0.02, -0.06), 0.065, 'black', roughness=0.3)
    for side in (-1, 1):
        eye(snout.front(side * 0.12, 0.1, -0.03), 0.045)
        Blob((-0.1 + side * 0.25, -0.3, 0.06), (0.1, 0.12, 0.06), 'tan')
    smile(snout.front(-0.02, -0.12, 0.0), 0.1)
    return {'azimuth': -32}


@model('squirrel')
def squirrel():
    torso, head = critter('orange', belly='cream', head=(0.42, 0.38, 0.38), head_z=1.18, body=(0.38, 0.34, 0.46))
    pointed_ears(head, 'orange', inner='cream', spread=0.24, height=0.26, tilt=6)
    muzzle(head, 'cream', radii=(0.15, 0.1, 0.1), nose='dark_brown', nose_size=0.045)
    face(head, eye_dx=0.15, eye_dz=0.06, mouth=False)
    tail = [(0.2, 0.32, 0.2), (0.6, 0.45, 0.45), (0.72, 0.4, 0.95), (0.55, 0.3, 1.35), (0.3, 0.25, 1.45)]
    tube(tail, 0.24, 'orange')
    tube(tail[2:], 0.16, 'light_brown')
    sphere((0, -0.38, 0.62), (0.12, 0.1, 0.13), 'brown')
    cone((0, -0.38, 0.76), 0.07, 0.0, 0.08, 'dark_brown')
    for side in (-1, 1):
        tube([(side * 0.28, -0.15, 0.8), (side * 0.15, -0.34, 0.68), (side * 0.06, -0.42, 0.62)], 0.05, 'orange')
    return {'azimuth': -22}


@model('monkey')
def monkey():
    torso, head = critter('brown', belly='tan', head=(0.46, 0.4, 0.42), head_z=1.25)
    round_ears(head, 'brown', 'tan', spread=0.46, size=0.15, lift=0.2)
    mask = Blob(head.front(0, -0.04, -0.12), (0.34, 0.14, 0.3), 'tan')
    for side in (-1, 1):
        eye(head.front(side * 0.13, 0.06, -0.02), 0.065)
        tube([(side * 0.36, -0.05, 0.75), (side * 0.55, -0.1, 0.5), (side * 0.5, -0.2, 0.25)], 0.06, 'brown')
    smile(mask.front(0, -0.12, 0.0), 0.12)
    sphere(mask.front(0, -0.02, 0.0), (0.05, 0.02, 0.03), 'dark_brown')
    tube([(0.3, 0.3, 0.3), (0.7, 0.4, 0.4), (0.8, 0.3, 0.85), (0.6, 0.2, 1.0), (0.55, 0.2, 0.85)], 0.04, 'brown')
    for side in (-1, 1):
        sphere((side * 0.42, head.center.y, head.center.z + 0.25), (0.12, 0.06, 0.1), 'white')
    return {'azimuth': -18}
