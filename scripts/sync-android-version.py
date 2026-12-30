#!/usr/bin/env python3
"""Sincronizza versionCode e versionName in android/app/build.gradle leggendo la versione da www/app.js."""
import re
from pathlib import Path

app_js = Path("www/app.js")
app_text = app_js.read_text(encoding="utf-8") if app_js.exists() else ""
m = re.search(r"CACHE_VERSION\s*=\s*'nesc-m3-v(\d+)'", app_text)
mv = re.search(r"APP_DISPLAY_VERSION\s*=\s*'([^']+)'", app_text)
VERSION_CODE = int(m.group(1)) if m else 227
VERSION_NAME = mv.group(1) if mv else "1.137.06V"

gradle_path = Path("android/app/build.gradle")
if not gradle_path.exists():
    raise FileNotFoundError(f"File non trovato: {gradle_path}")

text = gradle_path.read_text(encoding="utf-8")
text_new = re.sub(r"\bversionCode\s+\d+", f"versionCode {VERSION_CODE}", text, count=1)
text_new = re.sub(r'\bversionName\s+"[^"]*"', f'versionName "{VERSION_NAME}"', text_new, count=1)

gradle_path.write_text(text_new, encoding="utf-8")
print(f"Versione Android sincronizzata: versionCode={VERSION_CODE}, versionName={VERSION_NAME}")
