import ast
from dataclasses import dataclass
from typing import Any, Optional


@dataclass
class ParamDef:
    name: str
    type: str
    default: Any
    min: float
    max: float
    step: float
    label: str


def extract_params(code: str) -> list[ParamDef]:
    """Extract parametric variables from Sand3D code."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return []
    
    params = []
    
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name):
                    var_name = target.id
                    value = None
                    
                    # Try to extract literal value
                    if isinstance(node.value, ast.Constant):
                        value = node.value.value
                    elif isinstance(node.value, ast.Tuple):
                        try:
                            value = tuple(elt.value for elt in node.value.elts)
                        except AttributeError:
                            pass
                    elif isinstance(node.value, ast.BinOp):
                        # Handle simple arithmetic
                        try:
                            value = eval(compile(ast.Expression(node.value), "<string>", "eval"))
                        except Exception:
                            pass
                    
                    if value is not None:
                        param_type = _infer_type(value)
                        param_def = _create_param_def(var_name, value, param_type)
                        if param_def:
                            params.append(param_def)
    
    return params


def _infer_type(value: Any) -> str:
    """Infer parameter type."""
    if isinstance(value, bool):
        return "bool"
    elif isinstance(value, (int, float)):
        return "number"
    elif isinstance(value, tuple) and len(value) in (3, 4):
        return "color"
    elif isinstance(value, str):
        return "string"
    return "unknown"


def _create_param_def(name: str, value: Any, param_type: str) -> Optional[ParamDef]:
    """Create ParamDef with appropriate min/max/step."""
    if param_type == "number":
        if isinstance(value, int):
            min_val = max(0, value * 0.1)
            max_val = value * 5
            step = 1
        else:
            min_val = value * 0.1
            max_val = value * 5
            step = 0.1
        
        return ParamDef(
            name=name,
            type="number",
            default=value,
            min=min_val,
            max=max_val,
            step=step,
            label=name.replace("_", " ").title()
        )
    elif param_type == "color":
        return ParamDef(
            name=name,
            type="color",
            default=value,
            min=0,
            max=1,
            step=0.01,
            label=name.replace("_", " ").title()
        )
    elif param_type == "bool":
        return ParamDef(
            name=name,
            type="bool",
            default=value,
            min=0,
            max=1,
            step=1,
            label=name.replace("_", " ").title()
        )
    
    return None