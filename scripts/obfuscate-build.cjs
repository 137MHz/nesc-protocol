#!/usr/bin/env node
/**
 * NESC // Hardening & Offuscamento Build Android (solo in CI/CD prima di cap sync)
 * Offusca tutti i file JS (proteggendo stringhe e prompt), minifica HTML e CSS.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const JavaScriptObfuscator = require('javascript-obfuscator');
const CleanCSS = require('clean-css');
const { minify: minifyHtml } = require('html-minifier-terser');

const wwwDir = path.resolve(process.cwd(), 'www');

function collectFiles(dir, ext, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, ext, out);
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      out.push(full);
    }
  }
  return out;
}

async function run() {
  const jsFiles = collectFiles(wwwDir, '.js');
  for (const file of jsFiles) {
    const rel = path.relative(wwwDir, file);
    if (rel === 'sw.js') continue;
    const src = fs.readFileSync(file, 'utf8');
    const result = JavaScriptObfuscator.obfuscate(src, {
      compact: true,
      controlFlowFlattening: false,
      deadCodeInjection: false,
      debugProtection: false,
      disableConsoleOutput: true,
      identifierNamesGenerator: 'hexadecimal',
      renameGlobals: false,
      selfDefending: false,
      simplify: true,
      splitStrings: true,
      splitStringsChunkLength: 12,
      stringArray: true,
      stringArrayCallsTransform: true,
      stringArrayEncoding: ['rc4'],
      stringArrayIndexShift: true,
      stringArrayRotate: true,
      stringArrayShuffle: true,
      stringArrayThreshold: 0.85,
      unicodeEscapeSequence: false
    });
    fs.writeFileSync(file, result.getObfuscatedCode(), 'utf8');
    execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
    console.log(`[OBFUSCATED JS] ${rel}`);
  }

  const cssPath = path.join(wwwDir, 'styles.css');
  if (fs.existsSync(cssPath)) {
    const cssSrc = fs.readFileSync(cssPath, 'utf8');
    const cssOut = new CleanCSS({ level: 1 }).minify(cssSrc);
    if (!cssOut.errors.length && cssOut.styles) {
      fs.writeFileSync(cssPath, cssOut.styles, 'utf8');
      console.log('[MINIFIED CSS] styles.css');
    }
  }

  for (const htmlName of ['index.html', 'privacy.html']) {
    const htmlPath = path.join(wwwDir, htmlName);
    if (!fs.existsSync(htmlPath)) continue;
    const htmlSrc = fs.readFileSync(htmlPath, 'utf8');
    const htmlMin = await minifyHtml(htmlSrc, {
      collapseWhitespace: true,
      removeComments: true,
      minifyCSS: true,
      minifyJS: true
    });
    fs.writeFileSync(htmlPath, htmlMin, 'utf8');
    console.log(`[MINIFIED HTML] ${htmlName}`);
  }
}

run().catch((err) => {
  console.error('Errore offuscamento build:', err);
  process.exit(1);
});
