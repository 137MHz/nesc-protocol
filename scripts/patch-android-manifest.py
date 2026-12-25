#!/usr/bin/env python3
"""Assicura i permessi VIBRATE e POST_NOTIFICATIONS in AndroidManifest.xml."""
from pathlib import Path

mf = Path("android/app/src/main/AndroidManifest.xml")
if mf.exists():
    txt = mf.read_text(encoding="utf-8")
    perms = [
        ("android.permission.VIBRATE", '<uses-permission android:name="android.permission.VIBRATE" />'),
        ("android.permission.POST_NOTIFICATIONS", '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />'),
    ]
    missing = [tag for name, tag in perms if name not in txt]
    if missing:
        txt = txt.replace("<application", "    " + "\n    ".join(missing) + "\n    <application", 1)
        mf.write_text(txt, encoding="utf-8")
        print("Permessi Android aggiunti:", len(missing))
    else:
        print("Permessi Android già presenti")
