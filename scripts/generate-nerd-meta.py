#!/usr/bin/env python3
"""Genera automaticamente www/nerd-meta.json ad ogni build/deploy su GitHub."""
import json
import re
import subprocess
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WWW = ROOT / "www"
APP_JS = WWW / "app.js"

app_text = APP_JS.read_text(encoding="utf-8") if APP_JS.exists() else ""
m_ver = re.search(r"APP_DISPLAY_VERSION\s*=\s*'([^']+)'", app_text)
m_build = re.search(r"CACHE_VERSION\s*=\s*'nesc-m3-v(\d+)'", app_text)
version = m_ver.group(1) if m_ver else "1.137.06X"
build = int(m_build.group(1)) if m_build else 229

SCAN_DIRS = [WWW, ROOT / "scripts", ROOT / ".github", ROOT / "api"]
EXT_MAP = {
    ".js": "js",
    ".cjs": "js",
    ".css": "css",
    ".html": "html",
    ".py": "cfg",
    ".yml": "cfg",
    ".yaml": "cfg",
    ".json": "cfg",
}

buckets = {"js": {"lines": 0, "files": 0}, "css": {"lines": 0, "files": 0}, "html": {"lines": 0, "files": 0}, "cfg": {"lines": 0, "files": 0}}
total_files = 0

for d in SCAN_DIRS:
    if not d.exists():
        continue
    for f in d.rglob("*"):
        if not f.is_file() or f.name == "nerd-meta.json":
            continue
        key = EXT_MAP.get(f.suffix.lower())
        if not key:
            continue
        total_files += 1
        buckets[key]["files"] += 1
        try:
            buckets[key]["lines"] += len(f.read_text(encoding="utf-8", errors="ignore").splitlines())
        except Exception:
            pass

total_lines = sum(v["lines"] for v in buckets.values()) or 1

modules = []
for mod_name, label, color in [
    ("app.js", "Controller", "var(--glitch-cyan,#00f0ff)"),
    ("engine.js", "Motore Calcolo", "#39ff88"),
    ("styles.css", "UI & Glitch", "#ff2bd6"),
    ("tarot-art.js", "SVG Lame", "#ffc857"),
    ("lexicon.js", "Dizionario", "#b8a4ff"),
]:
    p = WWW / mod_name
    if p.exists():
        lines = len(p.read_text(encoding="utf-8", errors="ignore").splitlines())
        kb = round(p.stat().st_size / 1024, 1)
        modules.append({"name": mod_name, "label": label, "lines": lines, "kb": kb, "color": color})

ota_list = []
try:
    out = subprocess.check_output(
        ["git", "log", "-n", "3", "--date=format:%d/%m/%Y • %H:%M", "--pretty=format:%h|%ad|%s"],
        cwd=str(ROOT),
        text=True,
        stderr=subprocess.DEVNULL,
    )
    for line in out.strip().splitlines():
        parts = line.split("|", 2)
        if len(parts) == 3:
            ota_list.append({"ver": f"Commit {parts[0]}", "dt": parts[1], "note": parts[2]})
except Exception:
    pass

if not ota_list:
    now_str = datetime.now().strftime("%d/%m/%Y • %H:%M")
    ota_list = [{"ver": f"V {version} (Build {build})", "dt": now_str, "note": "Aggiornamento automatico OTA."}]

payload = {
    "version": version,
    "build": build,
    "generatedAt": datetime.now().strftime("%d/%m/%Y • %H:%M"),
    "totalLines": total_lines,
    "totalFiles": total_files,
    "languages": [
        {"key": "js", "label": "JavaScript (ES6+ / Node)", "lines": buckets["js"]["lines"], "pct": round(buckets["js"]["lines"] * 100 / total_lines, 1), "color": "var(--glitch-cyan,#00f0ff)"},
        {"key": "css", "label": "CSS3 (M3 + Glitch + Animazioni)", "lines": buckets["css"]["lines"], "pct": round(buckets["css"]["lines"] * 100 / total_lines, 1), "color": "#ff2bd6"},
        {"key": "cfg", "label": "Python / YAML / JSON (Build & CI)", "lines": buckets["cfg"]["lines"], "pct": round(buckets["cfg"]["lines"] * 100 / total_lines, 1), "color": "#ffc857"},
        {"key": "html", "label": "HTML5", "lines": buckets["html"]["lines"], "pct": round(buckets["html"]["lines"] * 100 / total_lines, 1), "color": "#39ff88"},
    ],
    "modules": modules,
    "ota": ota_list,
}

(WWW / "nerd-meta.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"nerd-meta.json aggiornato: V {version} (Build {build}), {total_lines} righe, {total_files} file")
