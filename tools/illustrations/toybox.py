"""Shared scene, style and modelling helpers for the Petit Malin illustrations.

Every picture is built from soft primitives (spheres, rounded cylinders, bevelled boxes, tubes) with a
matte "painted wooden toy" material, lit and framed the same way, so the whole set reads as one family.
Conventions: +Z is up, models face -Y (towards the camera), the model stands on z = 0.
"""

import math

import bpy
from mathutils import Vector

# Palette tuned to the app theme (src/shared/ui/theme.ts): warm, saturated, never neon.
PALETTE = {
    'white': '#F2EDE6',
    'cream': '#FBE8C8',
    'black': '#2B2730',
    'grey': '#9AA0AE',
    'dark_grey': '#5E6372',
    'light_grey': '#D5D9E2',
    'red': '#E8463C',
    'dark_red': '#B32D2A',
    'pink': '#F79AB0',
    'light_pink': '#FFC9D4',
    'orange': '#F7902F',
    'yellow': '#FFCB2E',
    'light_yellow': '#FFE58A',
    'green': '#5DBB4A',
    'dark_green': '#2F8A3C',
    'light_green': '#A6DD6A',
    'teal': '#1FAE9B',
    'blue': '#3D7BEA',
    'light_blue': '#8CC8F5',
    'sky': '#BFE3FA',
    'navy': '#2A4A9A',
    'purple': '#8E5BD6',
    'brown': '#9A6236',
    'light_brown': '#C98F55',
    'dark_brown': '#5E3A22',
    'tan': '#E8C08A',
    'gold': '#F5B321',
}


def _linear(channel: float) -> float:
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def rgba(color: str) -> tuple:
    value = PALETTE.get(color, color).lstrip('#')
    return tuple(_linear(int(value[i : i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


_materials: dict = {}


def material(color: str, roughness: float = 0.55, emission: float = 0.0, alpha: float = 1.0):
    key = (color, roughness, emission, alpha)
    if key in _materials:
        return _materials[key]
    mat = bpy.data.materials.new(f'{color}-{roughness}-{emission}-{alpha}')
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = rgba(color)
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Coat Weight'].default_value = 0.15
    bsdf.inputs['Coat Roughness'].default_value = 0.35
    if emission > 0:
        bsdf.inputs['Emission Color'].default_value = rgba(color)
        bsdf.inputs['Emission Strength'].default_value = emission
    if alpha < 1:
        bsdf.inputs['Alpha'].default_value = alpha
        bsdf.inputs['Transmission Weight'].default_value = 0.6
    _materials[key] = mat
    return mat


def reset() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _materials.clear()


def _finish(obj, color, rot=(0, 0, 0), smooth=True, roughness=0.55, emission=0.0, alpha=1.0):
    obj.rotation_euler = [math.radians(angle) for angle in rot]
    obj.data.materials.append(material(color, roughness, emission, alpha))
    if smooth:
        for polygon in obj.data.polygons:
            polygon.use_smooth = True
    return obj


def _bevel(obj, width, segments=4):
    if width > 0:
        modifier = obj.modifiers.new('bevel', 'BEVEL')
        modifier.width = width
        modifier.segments = segments
        modifier.limit_method = 'ANGLE'
        modifier.harden_normals = False
    return obj


# Primitives ------------------------------------------------------------------------------------


def sphere(loc, scale, color, rot=(0, 0, 0), **style):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=loc)
    obj = bpy.context.object
    obj.scale = (scale, scale, scale) if isinstance(scale, (int, float)) else scale
    return _finish(obj, color, rot, **style)


def cylinder(loc, radius, depth, color, rot=(0, 0, 0), bevel=0.04, verts=48, **style):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    obj = _finish(bpy.context.object, color, rot, **style)
    return _bevel(obj, min(bevel, radius * 0.5, depth * 0.45))


def cone(loc, radius1, radius2, depth, color, rot=(0, 0, 0), bevel=0.03, verts=48, **style):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=radius1, radius2=radius2, depth=depth, location=loc)
    obj = _finish(bpy.context.object, color, rot, **style)
    return _bevel(obj, min(bevel, depth * 0.3))


def box(loc, size, color, rot=(0, 0, 0), bevel=0.06, **style):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj = _finish(obj, color, rot, **style)
    return _bevel(obj, min(bevel, *(s * 0.45 for s in size)))


def torus(loc, major, minor, color, rot=(0, 0, 0), **style):
    bpy.ops.mesh.primitive_torus_add(
        location=loc, major_radius=major, minor_radius=minor, major_segments=64, minor_segments=24
    )
    return _finish(bpy.context.object, color, rot, **style)


def tube(points, radius, color, **style):
    """Smooth rounded tube through 3D points (stems, tails, handles, whiskers)."""
    curve = bpy.data.curves.new('tube', 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 6
    curve.use_fill_caps = True
    spline = curve.splines.new('BEZIER')
    spline.bezier_points.add(len(points) - 1)
    for point, co in zip(spline.bezier_points, points):
        point.co = co
        point.handle_left_type = point.handle_right_type = 'AUTO'
    obj = bpy.data.objects.new('tube', curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material(color, style.get('roughness', 0.55)))
    return obj


def extrude(outline, depth, color, loc=(0, 0, 0), rot=(90, 0, 0), bevel=0.04, **style):
    """Flat 2D outline (x, y) extruded into a chunky rounded slab; by default it stands facing the camera."""
    curve = bpy.data.curves.new('slab', 'CURVE')
    curve.dimensions = '2D'
    curve.fill_mode = 'BOTH'
    curve.extrude = depth / 2
    curve.bevel_depth = bevel
    curve.bevel_resolution = 4
    spline = curve.splines.new('POLY')
    spline.points.add(len(outline) - 1)
    for point, (x, y) in zip(spline.points, outline):
        point.co = (x, y, 0, 1)
    spline.use_cyclic_u = True
    obj = bpy.data.objects.new('slab', curve)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = [math.radians(angle) for angle in rot]
    obj.data.materials.append(material(color, style.get('roughness', 0.55), style.get('emission', 0.0)))
    return obj


def smooth_outline(points, samples=12):
    """Catmull-Rom resampling of a closed polygon: rounded silhouettes from a handful of points."""
    result = []
    count = len(points)
    for index in range(count):
        p0, p1, p2, p3 = (Vector(points[(index + offset) % count]) for offset in (-1, 0, 1, 2))
        for step in range(samples):
            t = step / samples
            t2, t3 = t * t, t * t * t
            point = 0.5 * (
                2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3
            )
            result.append((point.x, point.y))
    return result


class Blob:
    """Ellipsoid that knows its own surface, so faces, spots and seeds can be placed on it.

    `taper` = (bottom, top) horizontal scale, for eggs, pears, strawberries and carrots.
    """

    def __init__(self, center, radii, color, taper=(1.0, 1.0), rot=(0, 0, 0), **style):
        self.center = Vector(center)
        self.radii = Vector(radii)
        self.taper = taper
        self.obj = sphere(center, radii, color, rot=rot, **style)
        if taper != (1.0, 1.0):
            for vertex in self.obj.data.vertices:
                scale = self._scale(vertex.co.z)
                vertex.co.x *= scale
                vertex.co.y *= scale

    def _scale(self, z):
        bottom, top = self.taper
        return bottom + (top - bottom) * (z + 1) / 2

    def point(self, lon, lat, out=0.0):
        """Surface point at longitude/latitude in degrees (lon 0 faces the camera, lat 90 is the top)."""
        lon, lat = math.radians(lon), math.radians(lat)
        local = Vector((math.cos(lat) * math.sin(lon), -math.cos(lat) * math.cos(lon), math.sin(lat)))
        scale = self._scale(local.z)
        surface = Vector((local.x * scale * self.radii.x, local.y * scale * self.radii.y, local.z * self.radii.z))
        normal = Vector((surface.x / self.radii.x**2, surface.y / self.radii.y**2, surface.z / self.radii.z**2)).normalized()
        return tuple(self.center + surface + normal * out)

    def front(self, dx, dz, out=0.0):
        """Point on the camera-facing side, `dx`/`dz` away from the centre."""
        rx, ry, rz = self.radii
        z = max(-1.0, min(1.0, dz / rz))
        scale = self._scale(z)
        inside = max(0.0, 1 - (dx / (rx * scale)) ** 2 - z**2)
        return (self.center.x + dx, self.center.y - ry * scale * math.sqrt(inside) - out, self.center.z + dz)


def cutter(obj):
    """Turns an object into an invisible boolean cutter."""
    obj.name = 'cutter'
    obj.hide_render = True
    obj.display_type = 'WIRE'
    return obj


def subtract(target, tool):
    modifier = target.modifiers.new('cut', 'BOOLEAN')
    modifier.operation = 'DIFFERENCE'
    modifier.object = tool
    return target


# Faces -----------------------------------------------------------------------------------------


def eye(loc, size=0.09, look=(0, -1, 0), sclera=False):
    """Glossy cartoon eye: dark pupil with a white catch-light; `sclera` adds a white for dark faces."""
    direction = Vector(look).normalized()
    if sclera:
        sphere(Vector(loc) - direction * size * 0.4, size * 1.45, 'white', roughness=0.3)
    sphere(loc, size, 'black', roughness=0.15)
    sphere(Vector(loc) + direction * size * 0.62 + Vector((size * 0.3, 0, size * 0.32)), size * 0.32, 'white', roughness=0.2, emission=0.6)


def eyes(center, spacing, size=0.09, look=(0, -1, 0), sclera=False):
    x, y, z = center
    eye((x - spacing / 2, y, z), size, look, sclera)
    eye((x + spacing / 2, y, z), size, look, sclera)


def face(head, eye_dx=0.17, eye_dz=0.06, size=0.075, mouth=True, blush=True, sclera=False, mouth_dz=-0.16):
    """Eyes, cheeks and smile laid on the front of a head blob."""
    for side in (-1, 1):
        eye(head.front(side * eye_dx, eye_dz, -size * 0.35), size, sclera=sclera)
        if blush:
            x, y, z = head.front(side * (eye_dx + 0.09), eye_dz - 0.13, -0.03)
            sphere((x, y, z), (0.075, 0.04, 0.05), 'pink', roughness=0.8)
    if mouth:
        width = eye_dx * 0.8
        tube(
            [head.front(-width / 2, mouth_dz + 0.03, 0.005), head.front(0, mouth_dz - 0.025, 0.01), head.front(width / 2, mouth_dz + 0.03, 0.005)],
            0.016,
            'black',
        )


def cheeks(center, spacing, size=0.07):
    x, y, z = center
    for side in (-1, 1):
        sphere((x + side * spacing / 2, y, z), (size, size * 0.5, size * 0.7), 'pink', roughness=0.8)


def smile(center, width=0.16, color='black', thickness=0.018, depth_axis='y'):
    x, y, z = center
    points = [(x - width / 2, y, z + width * 0.18), (x, y - 0.01, z - width * 0.12), (x + width / 2, y, z + width * 0.18)]
    return tube(points, thickness, color)


# Scene -----------------------------------------------------------------------------------------


def setup_scene(resolution: int, samples: int) -> None:
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    preferences = bpy.context.preferences.addons['cycles'].preferences
    try:
        preferences.compute_device_type = 'METAL'
        preferences.get_devices()
        for device in preferences.devices:
            device.use = True
        scene.cycles.device = 'GPU'
    except TypeError:
        scene.cycles.device = 'CPU'
    scene.render.resolution_x = scene.render.resolution_y = resolution
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.compression = 90
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'
    scene.view_settings.exposure = -0.2

    world = bpy.data.worlds.new('world')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = rgba('#FFF4E4')
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9
    scene.world = world

    def light(kind, loc, energy, size, color='#FFFFFF', target=(0, 0, 0.5)):
        data = bpy.data.lights.new(kind, kind)
        data.energy = energy
        data.color = rgba(color)[:3]
        if kind == 'AREA':
            data.size = size
        else:
            data.angle = math.radians(size)
        obj = bpy.data.objects.new(kind, data)
        scene.collection.objects.link(obj)
        obj.location = loc
        obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

    light('SUN', (-4, -6, 8), 3.2, 12, '#FFF1DC')  # warm key, soft shadows
    light('AREA', (6, -4, 3), 450, 6, '#DDEBFF')  # cool fill
    light('AREA', (1, 6, 5), 600, 5, '#FFFFFF')  # rim light separates the silhouette

    # Invisible floor that only receives the contact shadow.
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
    floor = bpy.context.object
    floor.is_shadow_catcher = True
    floor.name = 'floor'
    outline(scene, floor, resolution)


OUTLINE_COLOR = '#4A3A35'


def outline(scene, floor, resolution: int) -> None:
    """Dark contour lines (Freestyle) so pale objects stay readable on a pale background."""
    ground = bpy.data.collections.new('ground')
    scene.collection.children.link(ground)
    for collection in floor.users_collection:
        collection.objects.unlink(floor)
    ground.objects.link(floor)

    scene.render.use_freestyle = True
    scene.render.line_thickness_mode = 'ABSOLUTE'
    scene.render.line_thickness = resolution / 512 * 5.5
    settings = bpy.context.view_layer.freestyle_settings
    settings.crease_angle = math.radians(120)
    lineset = settings.linesets[0] if settings.linesets else settings.linesets.new('outline')
    lineset.select_by_visibility = True
    lineset.select_by_edge_types = True
    lineset.select_by_collection = True
    lineset.collection = ground
    lineset.collection_negation = 'EXCLUSIVE'
    lineset.select_silhouette = True
    lineset.select_border = True
    lineset.select_crease = False
    lineset.select_external_contour = True
    style = lineset.linestyle or bpy.data.linestyles.new('outline')
    lineset.linestyle = style
    style.color = rgba(OUTLINE_COLOR)[:3]
    style.thickness = 1.0
    style.chaining = 'PLAIN'


def frame(azimuth=-24.0, elevation=16.0, margin=1.12, floor=True, aspect_ratio=1.0) -> None:
    """Orthographic camera at a gentle 3/4 view, fitted to the model's bounding box."""
    scene = bpy.context.scene
    scene.render.resolution_y = round(scene.render.resolution_x / aspect_ratio)
    if not floor:
        bpy.data.objects.remove(bpy.data.objects['floor'])
    data = bpy.data.cameras.new('camera')
    data.type = 'ORTHO'
    camera = bpy.data.objects.new('camera', data)
    scene.collection.objects.link(camera)
    scene.camera = camera

    az, el = math.radians(azimuth), math.radians(elevation)
    direction = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    camera.rotation_euler = (-direction).to_track_quat('-Z', 'Y').to_euler()
    if elevation == 90:
        # Looking straight down has no unique tracking roll: keep +X pointing right.
        camera.rotation_euler = (0, 0, az)
    camera.location = direction * 30
    bpy.context.view_layer.update()

    # Fit on the evaluated vertices: curve bounding boxes include Bézier handles and are far too large.
    to_camera = camera.matrix_world.inverted()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    points = []
    for obj in scene.objects:
        if obj.type in {'MESH', 'CURVE'} and obj.name != 'floor' and not obj.hide_render:
            evaluated = obj.evaluated_get(depsgraph)
            mesh = evaluated.to_mesh()
            transform = to_camera @ evaluated.matrix_world
            points += [transform @ vertex.co for vertex in mesh.vertices]
            evaluated.to_mesh_clear()
    xs, ys = [p.x for p in points], [p.y for p in points]
    center = Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, 0))
    camera.location = camera.matrix_world @ center
    data.ortho_scale = max(max(xs) - min(xs), (max(ys) - min(ys)) * aspect_ratio) * margin
