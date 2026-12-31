import ast

from app.core.pipeline import _ensure_export, _fix_boolean_consumption


def test_ensure_export_parts_form_preserves_indentation():
    code = """import sand3d as s3d

def sneaker(seed=0):
    part = ground_patch(seed=seed)
    return s3d.assembly('sneaker', part)

def ground_patch(seed=0, w=100):
    ob = s3d.box('ground', w, w, 5)
    s3d.material(ob, 'concrete', color='#e9e7df')
    return ob
"""
    out = _ensure_export(code)
    ast.parse(out)  # Must be syntactically valid Python
    assert "    s3d.material(ob, 'concrete', color='#e9e7df')" in out
    assert "__model = sneaker()" in out
    assert "s3d.export(__model, 'model.glb')" in out


def test_ensure_export_flat_boolean_result():
    code = """import sand3d as s3d
W = 20
body = s3d.box('body', W, W, W)
hole = s3d.cylinder('hole', 5, W)
result = s3d.cut(body, hole)
"""
    out = _ensure_export(code)
    ast.parse(out)
    assert "s3d.copy(hole)" in out
    assert "s3d.export(result, 'model.glb')" in out


def test_ensure_export_standalone_top_level_call():
    code = """import sand3d as s3d
s3d.box('cube', 20, 20, 20)
"""
    out = _ensure_export(code)
    ast.parse(out)
    assert "__model = s3d.box('cube', 20, 20, 20)" in out
    assert "s3d.export(__model, 'model.glb')" in out


def test_fix_boolean_consumption_ignores_kwargs_and_nested_calls():
    code = """import sand3d as s3d
a = s3d.box('a', 20, 20, 20)
b = s3d.box('b', 10, 10, 10)
r = 2
res = s3d.cut(a, b, fillet=r)
s3d.export(res, 'model.glb')
"""
    out = _fix_boolean_consumption(code)
    ast.parse(out)
    assert "s3d.copy(b)" in out
    assert "fillet=s3d.copy" not in out


def test_fix_transform_aliasing_copies_when_assigned_to_new_name():
    code = """import sand3d as s3d
def upper():
    panel = s3d.box('panel', 10, 2, 5)
    twin = s3d.transform(panel, mirror='x')
    return s3d.group('upper', panel, twin)
"""
    out = _fix_boolean_consumption(code)
    ast.parse(out)
    assert "twin = s3d.transform(s3d.copy(panel), mirror='x')" in out

