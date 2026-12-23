#!/usr/bin/env python3
"""Sincronizza versionCode e versionName in android/app/build.gradle per Google Play Console."""
import re
from pathlib import Path

VERSION_CODE = 77
VERSION_NAME = "1.77.0"

gradle_path = Path("android/app/build.gradle")
if not gradle_path.exists():
    raise FileNotFoundError(f"File non trovato: {gradle_path}")

text = gradle_path.read_text(encoding="utf-8")
text_new = re.sub(r"\bversionCode\s+\d+", f"versionCode {VERSION_CODE}", text, count=1)
text_new = re.sub(r'\bversionName\s+"[^"]*"', f'versionName "{VERSION_NAME}"', text_new, count=1)

gradle_path.write_text(text_new, encoding="utf-8")
print(f"Versione Android sincronizzata: versionCode={VERSION_CODE}, versionName={VERSION_NAME}")
