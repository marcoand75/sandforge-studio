from app.core.hardware import detect_hardware

VALID = {"eco", "balanced", "sweetspot", "quality", "studio"}


def test_detect_hardware_returns_valid_profile():
    p = detect_hardware()
    assert p.name in VALID
    assert p.recommended_model
    assert p.vram_estimate_gb >= 0