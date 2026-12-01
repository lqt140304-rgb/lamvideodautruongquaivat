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
      import {MinotaurFrontRig} from './src/chars/minotaur-views/MinotaurFrontRig';
      import {MinotaurBackRig} from './src/chars/minotaur-views/MinotaurBackRig';
      export * from ${JSON.stringify(rigSource.replaceAll('\\', '/'))};
      export {minoFrontPose, mixMinoFront} from './src/chars/minotaur-views/MinotaurFrontRig';
      export {minoBackPose} from './src/chars/minotaur-views/MinotaurBackRig';
      export {minoViewGripGeom} from './src/chars/minotaur-views/MinotaurViewsCore';
      export const svg = ({view, ...props}, identifierPrefix) => renderToStaticMarkup(React.createElement(
        'svg', null, React.createElement(
          view === 'front' ? MinotaurFrontRig : view === 'back' ? MinotaurBackRig : MinotaurRig, props)),
        {identifierPrefix}).slice(5, -6);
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
  const {svg, MINO_KINDS, MINO_LIMITS, minoPose, minoSmashPose, minoRigAngles, minoFootGeom, minoAxeClearance,
    minoFrontPose, mixMinoFront, minoBackPose, minoViewGripGeom, minoOffGripError,
    minoHornChargePose, minoHornTip, MINO_HORN_CHARGE_DURATION, MINO_HORN_CHARGE_RELEASE, MINO_HORN_CHARGE_IMPACT} = require(bundle);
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

  for (const [view, sample] of [['front', minoFrontPose], ['back', minoBackPose]]) {
    const poses = ['guard', 'chopUp', 'chopDown'].map(kind => sample(kind, 7));
    for (let t = 0; t < 1; t += .05) poses.push(mixMinoFront(poses[1], poses[2], t));
    for (const p of poses) {
      const g = minoViewGripGeom(p, view);
      const x = g.far[0] - g.near[0], y = g.far[1] - g.near[1], r = g.angle*Math.PI/180;
      assert.ok(Math.abs(x*Math.cos(r) + y*Math.sin(r)) < tolerance
        && Math.abs(Math.hypot(x,y) - p.gripSpan) < tolerance, JSON.stringify({view, gripY:p.gripY, ...g}));
    }
  }
  for (const kind of ['guard', 'overhead']) {
    const error = minoOffGripError(minoPose(kind, 7));
    assert.ok(error < tolerance, JSON.stringify({kind, error}));
  }
  const planted = {};
  const hit = minoHornChargePose(MINO_HORN_CHARGE_IMPACT);
  const impactSvg = svg({pose:hit}, 'hit');
  const depthLayers = ['far-arm', 'torso', 'near-arm'].map(layer => impactSvg.indexOf(`data-rig-layer="${layer}"`));
  assert.ok(depthLayers[0] >= 0 && depthLayers[0] < depthLayers[1] && depthLayers[1] < depthLayers[2]);
  assert.deepEqual(minoHornTip(hit), minoHornTip(minoHornChargePose(MINO_HORN_CHARGE_IMPACT + 1)));
  for (let f = 0; f <= MINO_HORN_CHARGE_DURATION - 1; f += .125) {
    const p = minoHornChargePose(f);
    assert.ok(minoAxeClearance(p) >= 2, JSON.stringify({f, axe:minoAxeClearance(p)}));
    for (const [joint, angle] of Object.entries(minoRigAngles(p))) {
      const [min,max] = MINO_LIMITS[joint];
      assert.ok(Number.isFinite(angle) && angle >= min && angle <= max, JSON.stringify({f, joint, angle}));
    }
    for (const side of ['N','F']) {
      const foot = minoFootGeom(p, side);
      if (p[`foot${side}Y`] > tolerance) {
        delete planted[side];
        assert.ok(foot.y < foot.floorY + tolerance, JSON.stringify({f, side, foot}));
      } else {
        assert.ok(Math.abs(foot.y - foot.floorY) < tolerance && Math.abs(foot.tilt) < tolerance, JSON.stringify({f, side, foot}));
        if (planted[side]) assert.ok(Math.abs(foot.x - planted[side].x) < tolerance, JSON.stringify({f, side,foot,old:planted[side]}));
        planted[side] = foot;
      }
    }
  }

  const browser = process.env.RIG_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
  const profile = path.join(out, 'edge');
  const sheets = [
    ['minotaur-ba-goc', 3, 400, 520, [
      ['Ngang', {pose:minoPose('stand', 7)}],
      ['Chính diện', {view:'front', pose:minoFrontPose('stand', 7)}],
      ['Sau lưng', {view:'back', pose:minoBackPose('stand', 7)}],
    ]],
    ['minotaur-ngang', 1, 1200, 1200, [['Ngang', {pose:minoPose('stand', 7)}]]],
    ['minotaur-chinh-dien', 1, 1200, 1200, [['Chính diện', {view:'front', pose:minoFrontPose('stand', 7)}]]],
    ['minotaur-sau-lung', 1, 1200, 1200, [['Sau lưng', {view:'back', pose:minoBackPose('stand', 7)}]]],
    ['minotaur-gam-chinh-dien', 1, 1200, 1200, [['Gầm · chính diện', {view:'front', pose:minoFrontPose('roar', 7)}]]],
    ['minotaur-gam-sau-lung', 1, 1200, 1200, [['Gầm · sau lưng', {view:'back', pose:minoBackPose('roar', 7)}]]],
    ['minotaur-tham-do', 1, 1200, 1200, [['Thăm dò · ngang', {pose:minoPose('mazeListen', 7)}]]],
    ['minotaur-bo-riu', 1, 1200, 1200, [['Bổ rìu · ngang', {pose:minoSmashPose(8)}]]],
    ['minotaur-sung-chuan-bi', 1, 1200, 1200, [['Dồn lực · Sừng Định Mệnh', {pose:minoHornChargePose(12)}]]],
    ['minotaur-sung-lao', 1, 1200, 1200, [['Lao tới · Sừng Định Mệnh', {pose:minoHornChargePose(23)}]]],
    ['minotaur-sung-cham', 1, 1200, 1200, [['Chạm · Sừng Định Mệnh', {pose:minoHornChargePose(MINO_HORN_CHARGE_IMPACT)}]]],
    ['mino-sung-12', 4, 390, 320, [0,6,12,14,16,18,20,23,26,29,34,41].map(f => [
      `${f} · ${f < MINO_HORN_CHARGE_RELEASE ? 'Dồn lực' : f < MINO_HORN_CHARGE_IMPACT ? 'Lao' : 'Chạm và hãm'}`,
      {pose:minoHornChargePose(f)},
    ])],
    ['10-dang', 5, 376, 345, MINO_KINDS.slice(0, 10).map(kind => [kind, {pose: minoPose(kind, kind === 'walk' ? 10 : 7)}])],
    ['dang-dac-trung', 2, 590, 410, [
      ['Nghe động trong mê cung', {pose: minoPose('mazeListen', 7)}],
      ['Nhấc móng chuẩn bị cào đất', {pose: minoPose('scrapeSnort', 6)}],
      ['Gồng Sừng Định Mệnh', {pose: minoPose('destinyHorn', 7)}],
      ['Húc thấp xuyên hành lang', {pose: minoPose('hornCharge', 7)}],
    ]],
    ['khop-va-chieu-sau', 3, 455, 405, [
      ['Thủ rìu hai tay', {view:'front', pose:minoFrontPose('guard', 7)}],
      ['Giơ rìu hai tay', {view:'front', pose:minoFrontPose('chopUp', 7)}],
      ['Bổ rìu hai tay', {view:'front', pose:minoFrontPose('chopDown', 7)}],
      ['Cú bổ · giữa nhịp', {view:'front', pose:mixMinoFront(minoFrontPose('chopUp', 7),minoFrontPose('chopDown', 7),.55)}],
      ['Húc vào tiền cảnh', {view:'front', pose:minoFrontPose('headbutt', 7)}],
      ['Gầm · hàm nhìn từ sau', {view:'back', pose:minoBackPose('roar', 4)}],
      ...[0, 5, 10].map(f => [`Lao xa · đuôi trễ · f ${f}`, {view:'back', pose:minoBackPose('charge', f)}]),
      ['Thủ rìu · góc ngang', {pose:minoPose('guard', 7)}],
      ['Giơ rìu · góc ngang', {pose:minoPose('overhead', 7)}],
      ['Giơ rìu · góc sau', {view:'back', pose:minoBackPose('chopUp', 7)}],
      ['Lao vào tiền cảnh', {view:'front', pose:minoFrontPose('charge', 7)}],
      ['Bổ rìu · góc sau', {view:'back', pose:minoBackPose('chopDown', 7)}],
      ['Gầm · hàm khép', {view:'back', pose:minoBackPose('roar', 4, {mouth:0})}],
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
    const portrait = name.startsWith('minotaur-');
    const cells = panels.map(([label, props], index) => {
      const viewBox = name.startsWith('minotaur-sung-') || name === 'mino-sung-12' ? '-620 -1050 1750 1130'
        : name === 'minotaur-bo-riu' ? '-620 -1100 1620 1180'
        : portrait ? (props.view ? '-640 -985 1280 1045' : '-580 -985 1280 1045')
        : name === 'khop-va-chieu-sau' ? '-875 -1480 1750 1600' : '-760 -1350 1850 1510';
      return `<div><header>${label}</header>
      <svg viewBox="${viewBox}" width="${w}" height="${h - 35}" preserveAspectRatio="xMidYMid meet">
        <line x1="-910" y1="0" x2="1190" y2="0" stroke="#ae5250" stroke-width="3"/>
        <g${name === 'silhouette' ? ' filter="url(#black)"' : ''}>${svg(props, 'p' + index)}</g>
      </svg></div>`;
    }).join('');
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
