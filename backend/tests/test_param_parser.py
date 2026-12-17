from app.core.param_parser import extract_params


def test_extract_params_basic():
    code = "width = 1.5\nheight = 2.0\nflag = True\n"
    params = extract_params(code)
    by_name = {p.name: p for p in params}
    assert "width" in by_name
    assert "height" in by_name
    assert "flag" in by_name
    assert by_name["width"].type == "number"
    assert by_name["flag"].type == "bool"


def test_extract_params_invalid_syntax():
    assert extract_params("def broken(:") == []


def test_extract_params_empty():
    assert extract_params("") == []