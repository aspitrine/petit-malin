"""One builder per picture id of src/shared/visual/visual.ts (PICTURES), grouped by family.

A builder creates its objects around the origin (model standing on z = 0, facing -Y) and may return
framing overrides for `toybox.frame` (azimuth, elevation, margin, floor, aspect_ratio).
"""

from . import animals, food, nature, objects, parking_vehicles, vehicles  # noqa: F401  (registers the builders)
from .registry import MODELS

__all__ = ['MODELS']
