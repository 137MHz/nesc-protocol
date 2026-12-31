#!/usr/bin/env python3
"""Assicura permessi, activity-alias Google Pixel per 10 icone launcher e plugin nativo."""
from pathlib import Path

ALIASES = [
    ("MainActivityAliasDefault", "@mipmap/ic_launcher", True),
    ("MainActivityAliasGold", "@mipmap/ic_launcher_gold", False),
    ("MainActivityAliasCrimson", "@mipmap/ic_launcher_crimson", False),
    ("MainActivityAliasMatrix", "@mipmap/ic_launcher_matrix", False),
    ("MainActivityAliasVoid", "@mipmap/ic_launcher_void", False),
    ("MainActivityAliasSolar", "@mipmap/ic_launcher_solar", False),
    ("MainActivityAliasIce", "@mipmap/ic_launcher_ice", False),
    ("MainActivityAliasNoir", "@mipmap/ic_launcher_noir", False),
    ("MainActivityAliasMoon", "@mipmap/ic_launcher_moon", False),
    ("MainActivityAliasEye", "@mipmap/ic_launcher_eye", False),
]

mf = Path("android/app/src/main/AndroidManifest.xml")
if mf.exists():
    txt = mf.read_text(encoding="utf-8")
    perms = [
        ("android.permission.VIBRATE", '<uses-permission android:name="android.permission.VIBRATE" />'),
        ("android.permission.POST_NOTIFICATIONS", '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />'),
        ("android.permission.ACCESS_COARSE_LOCATION", '<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />'),
        ("android.permission.ACCESS_FINE_LOCATION", '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />'),
        ("android.permission.RECORD_AUDIO", '<uses-permission android:name="android.permission.RECORD_AUDIO" />'),
        ("android.hardware.location.gps", '<uses-feature android:name="android.hardware.location.gps" android:required="false" />'),
    ]
    missing = [tag for name, tag in perms if name not in txt]
    if missing:
        txt = txt.replace("<application", "    " + "\n    ".join(missing) + "\n    <application", 1)

    if "MainActivityAliasDefault" not in txt:
        # Rimuove LAUNCHER dalla MainActivity diretta per evitare doppie icone su Pixel Launcher
        txt = txt.replace('<category android:name="android.intent.category.LAUNCHER" />', '', 1)
        alias_blocks = []
        for alias_name, icon_ref, enabled in ALIASES:
            en_str = "true" if enabled else "false"
            alias_blocks.append(
                f'        <activity-alias\n'
                f'            android:name=".{alias_name}"\n'
                f'            android:targetActivity=".MainActivity"\n'
                f'            android:enabled="{en_str}"\n'
                f'            android:exported="true"\n'
                f'            android:icon="{icon_ref}"\n'
                f'            android:roundIcon="{icon_ref}">\n'
                f'            <intent-filter>\n'
                f'                <action android:name="android.intent.action.MAIN" />\n'
                f'                <category android:name="android.intent.category.LAUNCHER" />\n'
                f'            </intent-filter>\n'
                f'        </activity-alias>'
            )
        txt = txt.replace("</application>", "\n".join(alias_blocks) + "\n    </application>", 1)

    mf.write_text(txt, encoding="utf-8")
    print("AndroidManifest.xml aggiornato (permessi + 10 activity-alias Pixel-safe)")

# Genera plugin nativo Capacitor per cambio icona sicuro su Google Pixel
pkg_dir = Path("android/app/src/main/java/com/nesc/protocollokarmico")
if pkg_dir.exists():
    plugin_java = pkg_dir / "NescLauncherIconPlugin.java"
    plugin_java.write_text(
        '''package com.nesc.protocollokarmico;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "NescLauncherIcon")
public class NescLauncherIconPlugin extends Plugin {
    private static final String[] ALL_ALIASES = {
        "MainActivityAliasDefault", "MainActivityAliasGold", "MainActivityAliasCrimson",
        "MainActivityAliasMatrix", "MainActivityAliasVoid", "MainActivityAliasSolar",
        "MainActivityAliasIce", "MainActivityAliasNoir", "MainActivityAliasMoon",
        "MainActivityAliasEye"
    };

    @PluginMethod
    public void setIcon(PluginCall call) {
        String target = call.getString("alias", "MainActivityAliasDefault");
        Context ctx = getContext();
        PackageManager pm = ctx.getPackageManager();
        String pkg = ctx.getPackageName();

        boolean valid = false;
        for (String a : ALL_ALIASES) {
            if (a.equals(target)) { valid = true; break; }
        }
        if (!valid) target = "MainActivityAliasDefault";

        // Abilita prima il nuovo alias (Pixel-safe: evita rimozione icona dalla home)
        pm.setComponentEnabledSetting(
            new ComponentName(pkg, pkg + "." + target),
            PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
            PackageManager.DONT_KILL_APP
        );
        for (String a : ALL_ALIASES) {
            if (!a.equals(target)) {
                pm.setComponentEnabledSetting(
                    new ComponentName(pkg, pkg + "." + a),
                    PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                    PackageManager.DONT_KILL_APP
                );
            }
        }
        JSObject ret = new JSObject();
        ret.put("applied", target);
        call.resolve(ret);
    }
}
''',
        encoding="utf-8",
    )

    main_act = pkg_dir / "MainActivity.java"
    if main_act.exists():
        mtxt = main_act.read_text(encoding="utf-8")
        if "NescLauncherIconPlugin" not in mtxt:
            mtxt = mtxt.replace(
                "public class MainActivity extends BridgeActivity {",
                "import android.os.Bundle;\n\npublic class MainActivity extends BridgeActivity {\n    @Override\n    public void onCreate(Bundle savedInstanceState) {\n        registerPlugin(NescLauncherIconPlugin.class);\n        super.onCreate(savedInstanceState);\n    }",
                1,
            )
            main_act.write_text(mtxt, encoding="utf-8")
    print("NescLauncherIconPlugin.java configurato!")
