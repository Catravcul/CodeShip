"""Builds one person with Blender's Python module (no Blender installed: `pip install bpy`, on the Python it asks for).

    python tools/blender/revision/construir.py base.blend carpeta_de_salida kushal

base.blend is the file of Blender's Human Base Meshes bundle (outside the repo). Several people may be built at once.
"""
import runpy
import sys
from pathlib import Path

import bpy

base, salida, pid = sys.argv[1:4]
bpy.ops.wm.open_mainfile(filepath=base)
sys.argv = ["persona_realista", "--", salida, "", pid]
runpy.run_path(str(Path(__file__).resolve().parents[1] / "persona_realista.py"), run_name="__main__")
