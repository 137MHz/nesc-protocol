#!/usr/bin/env python3
"""Inietta la configurazione di firma release fissa in android/app/build.gradle."""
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
    text = text.replace("    buildTypes {", signing_block + "    buildTypes {", 1)
if "signingConfig signingConfigs.release" not in text:
    text = text.replace(
        "        release {\n",
        "        release {\n            signingConfig signingConfigs.release\n",
        1,
    )

gradle_path.write_text(text, encoding="utf-8")
print("Firma release configurata correttamente in android/app/build.gradle")
