#!/usr/bin/env python3
"""Inietta la configurazione di firma release fissa in android/app/build.gradle."""
import re
from pathlib import Path

gradle_path = Path("android/app/build.gradle")
text = gradle_path.read_text(encoding="utf-8")

props_header = (
    'def keystorePropertiesFile = rootProject.file("keystore.properties")\n'
    "def keystoreProperties = new Properties()\n"
    "if (keystorePropertiesFile.exists()) {\n"
    "    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))\n"
    "}\n\n"
)

signing_block = (
    "    signingConfigs {\n"
    "        release {\n"
    '            storeFile file(keystoreProperties["storeFile"])\n'
    '            storePassword keystoreProperties["storePassword"]\n'
    '            keyAlias keystoreProperties["keyAlias"]\n'
    '            keyPassword keystoreProperties["keyPassword"]\n'
    "        }\n"
    "    }\n\n"
)

if "keystorePropertiesFile" not in text:
    text = props_header + text
if "signingConfigs {" not in text:
    text = re.sub(r"(\bbuildTypes\s*\{)", signing_block + r"\1", text, count=1)
if "signingConfig signingConfigs.release" not in text:
    text = re.sub(
        r"(\brelease\s*\{)",
        r"\1\n            signingConfig signingConfigs.release\n            shrinkResources true",
        text,
        count=1,
    )
text = re.sub(r"minifyEnabled\s+false", "minifyEnabled true", text)

gradle_path.write_text(text, encoding="utf-8")
print("Firma release configurata correttamente in android/app/build.gradle")
