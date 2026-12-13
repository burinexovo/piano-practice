# /// script
# dependencies = ["mcp>=1.12,<2"]
# ///
"""Local stdio tools for Blender piano lessons. No network listener."""
from pathlib import Path
import shutil
import subprocess
import tempfile
from mcp.server.fastmcp import FastMCP

server = FastMCP("Blender Piano Studio")
binary = shutil.which("blender") or "/Applications/Blender.app/Contents/MacOS/Blender"


@server.tool()
def blender_version() -> str:
    """Report the installed Blender version."""
    return subprocess.check_output([binary, "--version"], text=True, timeout=60).splitlines()[0]


@server.tool()
def render_c_major() -> str:
    """Create an animated Blender file and eight RH C major key frames in a new folder."""
    directory = Path.home() / "Movies" / "Piano Studio"
    directory.mkdir(exist_ok=True, parents=True)
    out = tempfile.mkdtemp(prefix="C-major-", dir=directory)
    with open(Path(out) / "render.log", "w") as log:
        subprocess.run([binary, "-b", "--factory-startup", "--python-exit-code", "1",
                        "-P", str(Path(__file__).with_name("lesson.py")), "--", out],
                       stdout=log, stderr=subprocess.STDOUT, check=True, timeout=600)
    return out


if __name__ == "__main__":
    server.run(transport="stdio")
