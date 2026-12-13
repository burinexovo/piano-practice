"""Build both self-contained HTML documents, including sampled audio."""
import base64
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"


def read(name):
    return (SRC / name).read_text(encoding="utf-8").strip()


def samples():
    notes = {}
    for pitch, offset in (("A", 9), ("C", 0), ("Ds", 3), ("Fs", 6)):
        for octave in range(9):
            midi = offset + 12 * (octave + 1)
            if 21 <= midi <= 108:
                data = ROOT / "assets" / "piano" / f"{pitch}{octave}.mp3"
                notes[midi] = base64.b64encode(data.read_bytes()).decode()
    return json.dumps(notes, separators=(",", ":"))


def build():
    translations = json.loads((ROOT / "scripts/en-translations.json").read_text())
    pattern = re.compile("|".join(map(re.escape, sorted(translations, key=len, reverse=True))))
    shell = read("shell.html")
    for name in ("nav", "daily", "finger", "lessons", "credits", "cover"):
        shell = shell.replace("{{"+name+"}}", read(name + (".svg" if name == "cover" else ".html")))
    modules = "audio routine technique reading double hanon chord rests theme"
    code = "\n".join(read(name + ".js") for name in modules.split())
    css = "\n".join(read(name + ".css") for name in ("fonts", "base", "studio"))
    frames = [base64.b64encode((ROOT / "assets/lesson" / f"{i}.jpg").read_bytes()).decode() for i in range(8)]
    audio = samples()
    for en in (False, True):
        body, script = shell, code
        head = read("head.html")
        if en:
            def translate(text):
                return pattern.sub(lambda m: translations[m.group()], text)
            body = translate(body).replace('href="piano-practice-en.html"', 'href="piano-practice.html"').replace("Switch to English", "切換至繁體中文").replace('lang="en"', 'lang="zh-Hant"')
            script = translate(code)
            head = head.replace('lang="zh-Hant"', 'lang="en"')
        result = f"""{head}
<style>{css}</style></head><body>
{read('icons.svg')}
{body}
<script id="piano-samples" type="application/json">{audio}</script>
<script>
function practiceLabel(zh, en) {{ return document.documentElement.lang === "en" ? en : zh; }}
{script}
{read("studio.js").replace("__FRAMES__", json.dumps(frames))}
</script>
<!-- {read('lucide-LICENSE.txt')} -->
{read('license.html')}
"""
        target = ROOT / ("piano-practice-en.html" if en else "piano-practice.html")
        target.write_text(result, encoding="utf-8")


if __name__ == "__main__":
    build()
