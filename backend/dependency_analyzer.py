
import ast
from pathlib import PurePosixPath


def analyze_python_dependencies(files):

    nodes = []
    edges = []
    module_map = {}

    # Build a map of module names to file paths
    for file in files:
        path = file["path"]

        if not path.endswith(".py"):
            continue

        module_path = PurePosixPath(path).with_suffix("")

        if module_path.name == "__init__":
            module_path = module_path.parent

        module_name = ".".join(module_path.parts)

        # Support both full module names and simple imports
        module_map[module_name] = path
        module_map[module_path.name] = path

        nodes.append({
            "id": path,
            "label": PurePosixPath(path).name,
            "path": path
        })

    # Analyze imports
    for file in files:
        path = file["path"]

        if not path.endswith(".py"):
            continue

        try:
            tree = ast.parse(file["content"])
        except SyntaxError:
            continue

        for item in ast.walk(tree):

            imported_modules = []

            if isinstance(item, ast.Import):
                imported_modules.extend(
                    alias.name for alias in item.names
                )

            elif isinstance(item, ast.ImportFrom):
                if item.module:
                    imported_modules.append(item.module)

            for module in imported_modules:

                target_path = module_map.get(module)

                if target_path and target_path != path:

                    edge = {
                        "source": path,
                        "target": target_path
                    }

                    if edge not in edges:
                        edges.append(edge)

    return {
        "nodes": nodes,
        "edges": edges
    }
    