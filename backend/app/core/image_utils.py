"""Image preprocessing utilities matching the official Dust Research v1 spec.

Spec (HuggingFace dust-research-v1 model card):
- Composite RGBA/transparency onto a solid white RGB background.
- Width and height must be multiples of 32 (minimum 32).
- Total area must satisfy width * height <= 512 * 512 (downscale proportionally with LANCZOS).
- Accept up to 4 reference images as data URLs.
"""

import base64
import io
import math
from typing import Tuple

from PIL import Image

MAX_AREA = 512 * 512
SIDE_MULTIPLE = 32
MIN_SIDE = 32


def fit_pil_image(img: Image.Image) -> Image.Image:
    """Flatten transparency onto white and fit dimensions to Dust vision constraints."""
    rgba = img.convert("RGBA")
    bg = Image.new("RGB", rgba.size, (255, 255, 255))
    bg.paste(rgba, mask=rgba.getchannel("A"))

    w, h = bg.size
    tw = max(MIN_SIDE, round(w / SIDE_MULTIPLE) * SIDE_MULTIPLE)
    th = max(MIN_SIDE, round(h / SIDE_MULTIPLE) * SIDE_MULTIPLE)

    if tw * th > MAX_AREA:
        beta = math.sqrt((w * h) / MAX_AREA)
        tw = max(MIN_SIDE, int(w / beta / SIDE_MULTIPLE) * SIDE_MULTIPLE)
        th = max(MIN_SIDE, int(h / beta / SIDE_MULTIPLE) * SIDE_MULTIPLE)

    if (tw, th) != bg.size:
        bg = bg.resize((tw, th), Image.Resampling.LANCZOS)
    return bg


def normalize_image_data_url(data_url: str) -> Tuple[str, int, int]:
    """Decode a data:image/... URL, normalize it to Dust specs, and re-encode as PNG data URL.

    Returns (normalized_data_url, width, height).
    """
    if not data_url.startswith("data:image/") or "," not in data_url:
        raise ValueError("image must be a valid base64 data:image/ URL")
    header, b64_data = data_url.split(",", 1)
    if ";base64" not in header:
        raise ValueError("image data URL must be base64 encoded")

    raw = base64.b64decode(b64_data)
    with Image.open(io.BytesIO(raw)) as img:
        fitted = fit_pil_image(img)
        w, h = fitted.size
        buf = io.BytesIO()
        fitted.save(buf, format="PNG", optimize=True)
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}", w, h
