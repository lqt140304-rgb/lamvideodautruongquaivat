const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../../spike-remotion');
const modules = path.join(root, 'node_modules');
const esbuild = require(path.join(modules, 'esbuild'));
const rigSource = path.join(root, 'src/chars/MinotaurRig.tsx');
const out = path.join(root, 'out/minotaur-rig');
fs.mkdirSync(out, {recursive: true});
const bundle = path.join(out, 'sheets.cjs');

async function main() {
  await esbuild.build({
    stdin: {contents: `
      import React from 'react';
      import {renderToStaticMarkup} from 'react-dom/server';
      import {MinotaurRig} from ${JSON.stringify(rigSource.replaceAll('\\', '/'))};
      export * from ${JSON.stringify(rigSource.replaceAll('\\', '/'))};
      export const svg = (props) => renderToStaticMarkup(React.createElement(MinotaurRig, props));
    `, resolveDir: root},
    bundle: true,
    platform: 'node',
    outfile: bundle,
    plugins: [{
      name: 'static-file-url',
      setup(build) {
        build.onResolve({filter: /^remotion$/}, () => ({path: 'remotion', namespace: 'static-file-url'}));
        build.onLoad({filter: /.*/, namespace: 'static-file-url'}, () => ({
          contents: `export const staticFile = name => ${JSON.stringify(pathToFileURL(path.join(root, 'public')).href) } + '/' + name;`,
        }));
      },
    }],
  });
  const {svg, MINO_KINDS, MINO_LIMITS, minoPose, minoSmashPose, minoRigAngles, minoFootGeom, minoAxeClearance} = require(bundle);
  const tolerance = .001;
  const attack = Array.from({length: 12}, (_, f) => minoSmashPose(f));
  for (let f = 0; f <= 11; f += .125) {
    assert.ok(minoAxeClearance(minoSmashPose(f)) >= 2);
    for (const side of ['N', 'F']) {
      const initial = minoFootGeom(attack[0], side);
      const foot = minoFootGeom(minoSmashPose(f), side);
      assert.ok(Math.abs(foot.x - initial.x) < tolerance && Math.abs(foot.y) < tolerance
        && Math.abs(foot.tilt) < tolerance, JSON.stringify({f, side, foot, initial}));
    }
  }
  for (const kind of MINO_KINDS) {
    for (let f = 0; f < 50; f += 1) {
      const p = minoPose(kind, f);
      assert.ok(minoAxeClearance(p) >= 2, JSON.stringify({kind, f, clearance: minoAxeClearance(p)}));
      for (const [joint, angle] of Object.entries(minoRigAngles(p))) {
        const [min, max] = MINO_LIMITS[joint];
        assert.ok(Number.isFinite(angle) && angle >= min && angle <= max, JSON.stringify({kind, f, joint, angle}));
      }
      for (const side of ['N','F']) {
        const foot = minoFootGeom(p, side);
        if (p[`foot${side}Y`] > tolerance) continue;
        assert.ok(Math.abs(foot.y) < tolerance && Math.abs(foot.tilt - p[`foot${side}Tilt`]) < tolerance,
          JSON.stringify({kind, f, side, foot}));
        assert.ok(Math.abs(foot.x - p[`foot${side}X`] + 480) < tolerance);
      }
    }
  }

  const browser = process.env.RIG_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
  const profile = path.join(out, 'edge');
  const sheets = [
    ['10-dang', 5, 376, 345, MINO_KINDS.slice(0, 10).map(kind => [kind, {pose: minoPose(kind, kind === 'walk' ? 10 : 7)}])],
    ['dang-dac-trung', 2, 590, 410, [
      ['Nghe động trong mê cung', {pose: minoPose('mazeListen', 7)}],
      ['Nhấc móng chuẩn bị cào đất', {pose: minoPose('scrapeSnort', 6)}],
      ['Gồng Sừng Định Mệnh', {pose: minoPose('destinyHorn', 7)}],
      ['Húc thấp xuyên hành lang', {pose: minoPose('hornCharge', 7)}],
    ]],
    ['bien-do', 6, 320, 330, Object.entries(MINO_LIMITS).flatMap(([joint, range]) =>
      range.map((angle, end) => [`${joint} · ${angle}°`, {
        pose: minoPose('stand', 0, ['elbowB','wristB'].includes(joint) ? {armB: -66, elbowB: 22} : {}),
        limitPreview: {joint, end},
      }]))],
    ['stand-smash-12', 6, 280, 305, attack.map((pose, f) => [
      `${String(f + 1).padStart(2, '0')} · ${f < 5 ? 'Dồn chân' : f < 8 ? 'Vung rìu' : f === 8 ? 'Chạm đòn' : 'Theo đà'}`, {pose},
    ])],
    ['silhouette', 3, 436, 420, [
      ['Chuẩn bị', {pose: minoPose('overhead', 7)}],
      ['Ra đòn', {pose: minoPose('smash', 7)}],
      ['Trúng đòn', {pose: minoPose('stagger', 7)}],
    ]],
  ];
  for (const [name, cols, w, h, panels] of sheets) {
    const destination = path.join(out, name + '.png');
    const html = path.join(out, name + '.html');
    const [width, height] = [cols * w, Math.ceil(panels.length / cols) * h];
    const cells = panels.map(([label, props]) => `<div><header>${label}</header>
      <svg viewBox="-760 -1350 1850 1510" width="${w}" height="${h - 35}" preserveAspectRatio="xMidYMid meet">
        <line x1="-910" y1="0" x2="1190" y2="0" stroke="#ae5250" stroke-width="3"/>
        <g${name === 'silhouette' ? ' filter="url(#black)"' : ''}>${svg(props)}</g>
      </svg></div>`).join('');
    fs.writeFileSync(html, `<!DOCTYPE html><meta charset="utf-8">
      <style>html,body{margin:0;background:#c5c6c8;overflow:hidden;font:600 16px Arial,sans-serif;color:#241d19}
      main{display:grid;grid-template-columns:repeat(${cols},${w}px)}
      main>div{text-align:center;height:${h}px;box-shadow:inset 0 0 0 1px #b8b9bb}
      header{height:34px;display:grid;place-items:center;background:#b9bbbc}
      </style><svg width="0" height="0" style="position:absolute"><defs><filter id="black" x="-30%" y="-30%" width="160%" height="160%">
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter></defs></svg><main>${cells}</main>`);
    const result = spawnSync(browser, ['--headless', '--no-first-run', '--disable-gpu', '--no-sandbox',
      '--allow-file-access-from-files', '--force-device-scale-factor=1',
      `--user-data-dir=${profile}`, `--window-size=${width},${height}`,
      `--screenshot=${destination}`, '--virtual-time-budget=1200', pathToFileURL(html).href],
    {encoding: 'utf8', windowsHide: true});
    if (result.error || result.status || !fs.existsSync(destination)) {
      throw new Error(result.error || result.stderr || `Missing ${destination}`);
    }
    console.log(destination);
  }
}

main().catch(error => {console.error(error); process.exitCode = 1;});
