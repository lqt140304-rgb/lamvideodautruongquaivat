const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const root = path.resolve(__dirname, '../../spike-remotion');
const modules = path.join(root, 'node_modules');
const esbuild = require(path.join(modules, 'esbuild'));
const {openBrowser} = require(path.join(modules, '@remotion/renderer'));
const out = path.join(root, 'out/nguu-joints');
fs.mkdirSync(out, {recursive: true});

const kinds = ['stand', 'walk', 'crouch', 'overhead', 'smash', 'guard', 'roar', 'kneel', 'stagger', 'spin'];
const tolerance = 0.001;

async function bundleRig() {
  const entry = './src/chars/nguu/NguuRig.tsx';
  const bundle = path.join(out, 'preview-rig.cjs');
  await esbuild.build({
    stdin: {contents: `
      import React from 'react';
      import {renderToStaticMarkup} from 'react-dom/server';
      import {NguuRig} from '${entry}';
      import {NguuFrontRig} from './src/chars/nguu-views/NguuFrontRig.tsx';
      import {NguuBackRig} from './src/chars/nguu-views/NguuBackRig.tsx';
      export * from '${entry}';
      export {nguuFrontPose, nguuFrontGeom, mixNguuFront} from './src/chars/nguu-views/NguuFrontRig.tsx';
      export {nguuBackPose} from './src/chars/nguu-views/NguuBackRig.tsx';
      const rigs = {front: NguuFrontRig, back: NguuBackRig};
      export const svg = (props, view) => renderToStaticMarkup(React.createElement(rigs[view] || NguuRig, props));
    `, resolveDir: root},
    outfile: bundle, bundle: true, platform: 'node',
    plugins: [{name: 'preview-files', setup(build) {
      build.onResolve({filter: /^remotion$/}, () => ({path: 'remotion', namespace: 'preview-files'}));
      build.onLoad({filter: /.*/, namespace: 'preview-files'}, () => ({
        contents: `export const staticFile = name => '../../public/' + name;`,
      }));
    }}],
  });
  return require(bundle);
}

function verify({NGUU_LIMITS, NGUU_SMASH_FRAMES, NGUU_SIGNATURE_KINDS, NGUU_HON_THIET_CON_FRAMES,
  nguuPose, nguuRigGeom, nguuSmashPose, nguuHonThietConPose}) {
  const planted = nguuRigGeom(nguuSmashPose(0));
  for (let frame = 0; frame < NGUU_SMASH_FRAMES; frame += 0.25) {
    const geom = nguuRigGeom(nguuSmashPose(frame));
    for (const side of ['N', 'F']) {
      assert.ok(geom[`ankle${side}`].every((value, i) => Math.abs(value - planted[`ankle${side}`][i]) < tolerance),
        `smash ${frame} ankle ${side} slides`);
      assert.ok(Math.abs(geom[`sole${side}`]) < tolerance, `smash ${frame} sole ${side} lifts`);
      assert.ok(Math.abs(geom[`footPitch${side}`]) < tolerance, `smash ${frame} sole ${side} rotates`);
    }
    assert.ok(geom.staffBottom <= 0, `smash ${frame} staff crosses the floor`);
  }
  for (const kind of [...kinds, ...NGUU_SIGNATURE_KINDS]) {
    for (let frame = 0; frame < 72; frame += 0.25) {
      const pose = nguuPose(kind, frame);
      const geom = nguuRigGeom(pose);
      assert.ok(geom.staffBottom <= 0, `${kind} ${frame} staff crosses the floor`);
      for (const [joint, [min, max]] of Object.entries(NGUU_LIMITS)) {
        assert.ok(geom.angle[joint] >= min && geom.angle[joint] <= max, `${kind} ${frame} ${joint} beyond limits`);
      }
      for (const side of ['N', 'F']) {
        assert.ok(Math.abs(geom[`ankle${side}`][0] - (pose[`foot${side}X`] - 930) / 2) < tolerance,
          `${kind} ${frame} ankle ${side} misses x target`);
        assert.ok(Math.abs(geom[`sole${side}`] + pose[`lift${side}`] / 2) < tolerance,
          `${kind} ${frame} sole ${side} misses y target`);
      }
    }
  }
  const initial = nguuRigGeom(nguuHonThietConPose(0));
  for (let frame = 0; frame < NGUU_HON_THIET_CON_FRAMES; frame += 0.25) {
    const geom = nguuRigGeom(nguuHonThietConPose(frame));
    for (const side of ['N', 'F']) {
      assert.ok(geom[`ankle${side}`].every((value, i) => Math.abs(value - initial[`ankle${side}`][i]) < tolerance),
        `Hỗn Thiết Côn ${frame}: foot ${side} slides`);
      assert.ok(Math.abs(geom[`sole${side}`]) < tolerance, `Hỗn Thiết Côn ${frame}: sole ${side} lifts`);
    }
    assert.ok(geom.staffBottom <= 0, `Hỗn Thiết Côn ${frame}: staff crosses the floor`);
    assert.ok(geom.fist.every((value, i) => Math.abs(value - geom.staffGrip[i]) < tolerance),
      `Hỗn Thiết Côn ${frame}: staff slides out of grip`);
  }
  for (const [side, start, end] of [['N', 0, 22], ['F', 18, 39]]) {
    const reference = nguuRigGeom(nguuPose('walk', start))[`ankle${side}`];
    for (let frame = start; frame < end - 0.1; frame += 0.25) {
      const actual = nguuRigGeom(nguuPose('walk', frame))[`ankle${side}`];
      assert.ok(actual.every((value, i) => Math.abs(value - reference[i]) < tolerance), `walk ${frame} foot ${side} slips`);
    }
  }
  for (const frame of [6, 15, 24]) {
    assert.ok(nguuRigGeom(nguuPose('staffTap3', frame)).staffBottom >= -3);
    assert.ok(nguuRigGeom(nguuPose('staffTap3', frame - 3)).staffBottom <= -30);
  }
  const brace = nguuRigGeom(nguuPose('wallBrace', 14));
  const staffSlope = (brace.staffTip[1] - brace.staffFoot[1]) / (brace.staffTip[0] - brace.staffFoot[0]);
  const distanceToShaft = Math.abs(brace.freeFist[1] - brace.fist[1] - (brace.freeFist[0] - brace.fist[0]) * staffSlope);
  assert.ok(distanceToShaft < 14 && brace.fist[0] - brace.freeFist[0] > 100);
}

const html = (svg, cells, cols, width, height, top = -1100) => `<!doctype html><meta charset="utf-8">
<style>
  body {margin:0;background:#ded8cb;font:14px Arial;color:#242322;}
  main {display:grid;width:max-content;grid-template-columns:repeat(${cols},${width}px);}
  article {box-sizing:border-box;border:1px solid #bbb2a3;}
  h2 {font-size:14px;margin:0;height:23px;padding:5px 8px 0;box-sizing:border-box;}
  svg {display:block;}
</style>
<main>${cells.map(({title, pose, jointPreview, silhouette, view}) => `
  <article><h2>${title}</h2>
    <svg width="${width - 2}" height="${height}" viewBox="${view ? -890 : -670} ${top} ${view ? 1780 : 1790} ${110 - top}" xmlns="http://www.w3.org/2000/svg">
      <line x1="${view ? -890 : -670}" x2="${view ? 890 : 1120}" y1="0" y2="0" stroke="#76756f" stroke-width="3"/>
      <g ${silhouette ? 'style="filter:brightness(0)"' : ''} ${view ? 'transform="scale(.5)"' : ''}>${svg({pose, jointPreview}, view)}</g>
    </svg>
  </article>`).join('')}</main>`;

async function capture(sheets) {
  process.chdir(root);
  const temp = path.join(out, 'chrome-temp');
  fs.mkdirSync(temp, {recursive: true});
  process.env.TEMP = temp;
  process.env.TMP = temp;
  const browser = await openBrowser('chrome', {browserExecutable: process.env.RIG_BROWSER, forceDeviceScaleFactor: 2});
  try {
    const page = await browser.newPage({context: {getSourceMap: () => null}, logLevel: 'warn',
      indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
    for (const [name, markup] of sheets) {
      const file = path.join(out, name + '.html');
      fs.writeFileSync(file, markup);
      await page.goto({url: pathToFileURL(file).href, timeout: 15000, options: {waitUntil: 'load'}});
      const {width, height, missing} = await page.evaluate(async () => {
        const main = document.querySelector('main');
        const sources = new Set([...document.querySelectorAll('image')].map((image) => image.getAttribute('href')));
        const pending = [...sources].map((src) => {
          const image = new Image();
          image.src = src;
          return image.decode().then(() => null, () => src);
        });
        return {width: main.scrollWidth, height: main.scrollHeight, missing: (await Promise.all(pending)).filter(Boolean)};
      });
      assert.deepEqual(missing, []);
      await page.setViewport({width, height, deviceScaleFactor: 2});
      const {value} = await page._client().send('Page.captureScreenshot', {
        format: 'png', captureBeyondViewport: true, clip: {x: 0, y: 0, width, height, scale: 1},
      });
      fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(value.data, 'base64'));
      console.log(name + '.png');
    }
  } finally {
    await browser.close({silent: true});
  }
}

async function main() {
  const rig = await bundleRig();
  verify(rig);
  const {svg, NGUU_LIMITS, NGUU_SMASH_FRAMES, NGUU_SIGNATURE_KINDS, nguuPose, nguuSmashPose,
    nguuFrontPose, nguuFrontGeom, nguuBackPose, mixNguuFront, nguuHonThietConPose} = rig;
  const sheets = [];
  const add = (name, ...args) => sheets.push([name, html(svg, ...args)]);
  add('01-10-dang', kinds.map(kind => ({title: kind, pose: nguuPose(kind, 14)})), 5, 360, 275);
  const limits = Object.entries(NGUU_LIMITS).flatMap(([joint, limits]) => limits.map((angle) => ({
    title: `${joint} · ${angle}°`, jointPreview: {[joint]: angle},
    pose: nguuPose('stand', 0, joint === 'wristB' || joint === 'elbowB' ? {armB: -45}
      : joint.startsWith('ankle') || joint.startsWith('knee') ? {liftN: 85, liftF: 85} : {}),
  })));
  for (let i = 0; i < limits.length; i += 12) {
    add(`02-bien-do-${i / 12 + 1}`, limits.slice(i, i + 12), 6, 300, 232);
  }
  add('03-stand-smash', Array.from({length: 12}, (_, i) => {
    const frame = Math.round(i * (NGUU_SMASH_FRAMES - 1) / 11);
    return {title: `F${String(frame).padStart(2, '0')}`, pose: nguuSmashPose(frame)};
  }), 6, 300, 232);
  add('04-bong-den', [
    {title: 'Chuẩn bị · F17', pose: nguuSmashPose(17)},
    {title: 'Ra đòn · F24', pose: nguuSmashPose(24)},
    {title: 'Trúng đòn · stagger', pose: nguuPose('stagger', 14)},
  ].map(cell => ({...cell, silhouette: true})), 3, 470, 338);
  const signatureTitles = ['Gõ gậy thị uy', 'Ngắm giếng trời', 'Chống vách ép', 'Cười khẩy khiêu chiến'];
  add('05-dang-dac-trung', NGUU_SIGNATURE_KINDS.map((kind, i) => ({
    title: signatureTitles[i], pose: nguuPose(kind, i === 0 ? 15 : 14),
  })), 4, 380, 340, -1640);
  const viewKinds = ['stand', 'guard', 'chopUp', 'charge', 'chopDown', 'roar', 'stagger', 'stompUp', 'stompDown'];
  const guards = ['guard', 'chopUp'].map(k => nguuFrontPose(k, 14));
  for (const pose of Array.from({length: 101}, (_, i) => mixNguuFront(...guards, i / 100))) {
    const {near, far, axis} = nguuFrontGeom(pose);
    assert.ok(Math.hypot(far[0] - near[0] - axis[0] * pose.gripSpan,
      far[1] - near[1] - axis[1] * pose.gripSpan) < 0.01,
      JSON.stringify({near, far, axis, span: pose.gripSpan, staff: pose.staff}));
  }
  for (const [view, pose] of [['front', nguuFrontPose], ['back', nguuBackPose]]) {
    assert.ok(nguuFrontGeom(pose('roar', 14)).bottomInFrame < 0, `${view} roar staff crosses floor`);
    add('06-' + view, viewKinds.map(kind => ({title: kind, pose: pose(kind, 14), view})), 3, 420, 350, -1480);
  }
  for (const [kind, label] of [['stand', 'Góc ngang · Đứng'], ['roar', 'Góc ngang · Gầm'], ['overhead', 'Góc ngang · Nâng gậy']]) {
    add(`09-side-${kind}`, [{title: label, pose: nguuPose(kind, 14)}], 1, 950, 850, -1150);
  }
  add('10-hon-thiet-con', [0, 8, 13, 17, 20, 22, 24, 26, 28, 32, 38, 47].map(frame => ({
    title: `F${String(frame).padStart(2, '0')}`, pose: nguuHonThietConPose(frame),
  })), 6, 360, 310, -1200);
  for (const [frame, label] of [[17, 'Dồn thế'], [24, 'Chạm đòn'], [28, 'Nhún giật'], [42, 'Về thủ']]) {
    add(`11-hon-thiet-con-F${frame}`, [{title: label, pose: nguuHonThietConPose(frame)}], 1, 1080, 850, -1200);
  }
  add('07-chan-ngang', ['crouch', 'kneel'].map(kind => ({title: kind, pose: nguuPose(kind, 14)})), 2, 540, 420);
  const start = nguuFrontPose('chopUp', 14), finish = nguuFrontPose('chopDown', 14);
  for (const step of Array.from({length: 101}, (_, i) => i / 100)) {
    const attack = nguuFrontGeom(mixNguuFront(start, finish, step));
    assert.ok(attack.bottomInFrame < 0, `front chop at ${step} staff crosses floor by ${attack.bottomInFrame}`);
  }
  add('08-bo-chinh-dien', [0, 0.25, 0.5, 0.75, 1].map(step => ({
    title: `${Math.round(step * 100)}%`, pose: mixNguuFront(start, finish, step), view: 'front',
  })), 5, 340, 315, -1480);
  for (const [view, pose] of [['front', nguuFrontPose], ['back', nguuBackPose]]) {
    for (const [kind, label] of [['stand', 'Dáng đứng'], ['roar', 'Gầm thị uy'], ['chopUp', 'Nâng gậy'], ['chopDown', 'Bổ về máy']]) {
      add(`09-${view}-${kind}`, [{title: label, pose: pose(kind, 14), view}], 1, 950, 850, -1480);
    }
  }
  if (!process.argv.includes('--check-only')) await capture(sheets);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
