import base64
import io

from PIL import Image

from app.core.image_utils import MAX_AREA, SIDE_MULTIPLE, fit_pil_image, normalize_image_data_url


def _make_data_url(width: int, height: int, mode: str = "RGBA", color=(255, 0, 0, 0)) -> str:
    img = Image.new(mode, (width, height), color)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{b64}"


def test_fit_pil_image_downscales_large_image_to_dust_spec():
    img = Image.new("RGBA", (1200, 900), (20, 40, 60, 255))
    out = fit_pil_image(img)
    w, h = out.size
    assert out.mode == "RGB"
    assert w % SIDE_MULTIPLE == 0 and h % SIDE_MULTIPLE == 0
    assert w >= SIDE_MULTIPLE and h >= SIDE_MULTIPLE
    assert w * h <= MAX_AREA


def test_normalize_image_data_url_flattens_transparency_to_white():
    url = _make_data_url(300, 300, mode="RGBA", color=(0, 0, 0, 0))
    norm_url, w, h = normalize_image_data_url(url)
    assert norm_url.startswith("data:image/png;base64,")
    assert w % SIDE_MULTIPLE == 0 and h % SIDE_MULTIPLE == 0
    assert w * h <= MAX_AREA
    raw = base64.b64decode(norm_url.split(",", 1)[1])
    with Image.open(io.BytesIO(raw)) as out:
        assert out.mode == "RGB"
        assert out.getpixel((0, 0)) == (255, 255, 255)
