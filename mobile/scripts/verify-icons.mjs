import { chromium } from '@playwright/test';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (file) => readFile(path.join(root, file));
const master = await read('desktop/build/icon-source.png');
const { background } = JSON.parse(await read('desktop/build/icon-settings.json'));
const expected = background
  .slice(1)
  .match(/../g)
  .map((value) => parseInt(value, 16));
const ios = 'mobile/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png';
const mac = 'desktop/build/icon-mac.png';
const web = 'web/public/icon.png';
const webIcon = await read(web);
assert.deepEqual(await read(ios), master, 'iOS must use the opaque master image');
assert.deepEqual(await read('mobile/assets/icon.png'), webIcon, 'Mobile UI must use the web icon');
const frames = [];
const ico = await read('desktop/build/icon.ico');
assert.equal(ico.readUInt16LE(0), 0);
assert.equal(ico.readUInt16LE(2), 1);
assert.equal(ico.readUInt16LE(4), 9);
let end = 6 + 16 * ico.readUInt16LE(4);
for (let index = 0; index < ico.readUInt16LE(4); index++) {
  const entry = 6 + index * 16;
  const size = ico[entry] || 256;
  const length = ico.readUInt32LE(entry + 8);
  const offset = ico.readUInt32LE(entry + 12);
  assert.equal(offset, end);
  assert.equal(ico[entry + 1] || 256, size);
  assert.equal(ico.readUInt16LE(entry + 6), 32);
  end += length;
  assert.ok(end <= ico.length);
  frames.push({ name: 'Windows ICO ' + size, size, inset: 0, bytes: ico.subarray(offset, end) });
}
assert.equal(end, ico.length);
assert.deepEqual(frames.at(-1).bytes, await read('desktop/ui/icon.png'));
const images = [
  { name: 'master', size: 1024, bytes: master },
  { name: mac, size: 1024, inset: 0.08, bytes: await read(mac) },
  { name: web, size: 1024, inset: 0, bytes: webIcon },
  ...frames,
];
for (const [file, size] of [
  ['desktop/build/store/StoreLogo.png', 50],
  ['desktop/build/store/Square150x150Logo.png', 150],
  ['desktop/build/store/Square44x44Logo.png', 44],
])
  images.push({ name: file, size, inset: 0, bytes: await read(file) });
for (const [density, size] of [
  ['mdpi', 48],
  ['hdpi', 72],
  ['xhdpi', 96],
  ['xxhdpi', 144],
  ['xxxhdpi', 192],
]) {
  for (const name of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
    const file = `mobile/android/app/src/main/res/mipmap-${density}/${name}`;
    const foreground = name === 'ic_launcher_foreground.png';
    images.push({
      name: file,
      size: foreground ? size * 2.25 : size,
      inset: foreground ? undefined : 0,
      bytes: await read(file),
    });
  }
}
const colors = (
  await read('mobile/android/app/src/main/res/values/ic_launcher_background.xml')
).toString();
assert.ok(colors.toLowerCase().includes(background));
for (const name of ['ic_launcher.xml', 'ic_launcher_round.xml']) {
  const xml = (await read('mobile/android/app/src/main/res/mipmap-anydpi-v26/' + name)).toString();
  assert.ok(xml.includes('@color/ic_launcher_background'));
  assert.ok(xml.includes('@mipmap/ic_launcher_foreground'));
}
const { storeManifest } = await import('../../desktop/scripts/store-policy.mjs');
const desktopVersion = JSON.parse(await read('desktop/package.json')).version;
assert.ok(
  storeManifest(
    { identityName: 'Test.Identity', publisher: 'CN=Test', publisherDisplayName: 'Test' },
    desktopVersion,
  ).includes('BackgroundColor="transparent"'),
);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const item of images) {
    const result = await page.evaluate(
      async ({ encoded, inset }) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + encoded;
        await image.decode();
        const { width, height } = image;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0);
        const data = context.getImageData(0, 0, width, height).data;
        let alpha = 0;
        for (let index = 3; index < data.length; index += 4) alpha += data[index];
        const rgba = (x, y) => {
          const index = (y * width + x) * 4;
          return Array.from(data.slice(index, index + 4));
        };
        const corners = [
          rgba(0, 0),
          rgba(width - 1, 0),
          rgba(0, height - 1),
          rgba(width - 1, height - 1),
        ];
        const edge = Math.ceil(width * inset);
        const midX = Math.floor(width / 2);
        const midY = Math.floor(height / 2);
        const sides = [
          rgba(edge, midY),
          rgba(width - 1 - edge, midY),
          rgba(midX, edge),
          rgba(midX, height - 1 - edge),
        ];
        return { width, height, coverage: alpha / (255 * width * height), corners, sides };
      },
      { encoded: item.bytes.toString('base64'), inset: item.inset ?? 0 },
    );
    assert.equal(result.width, item.size, item.name + ' width');
    assert.equal(result.height, item.size, item.name + ' height');
    if (item.inset === undefined) {
      assert.equal(result.coverage, 1, item.name + ' must be fully opaque');
      for (const corner of result.corners)
        assert.deepEqual(corner, [...expected, 255], item.name + ' background');
    } else {
      const roundedArea = 1 - (4 - Math.PI) * 0.22 ** 2;
      const expectedCoverage = (1 - 2 * item.inset) ** 2 * roundedArea;
      assert.ok(Math.abs(result.coverage - expectedCoverage) < 0.01, item.name + ' rounded area');
      // At 16px, the antialiased curve reaches the outermost pixel.
      const cornerAlphaLimit = item.size === 16 ? 16 : 0;
      for (const corner of result.corners)
        assert.ok(corner[3] <= cornerAlphaLimit, item.name + ' corner must be transparent');
      for (const side of result.sides)
        assert.deepEqual(side, [...expected, 255], item.name + ' background');
    }
  }
  if (process.argv.includes('--preview')) {
    const cards = [
      ['Windows', frames.at(-1).bytes],
      ['Mac', await read(mac)],
      ['iPhone (mask preview)', await read(ios)],
      ['Android', await read('mobile/android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png')],
      ['Web', webIcon],
    ];
    await page.setViewportSize({ width: 1120, height: 320 });
    await page.setContent(
      `<style>body{margin:0;padding:32px;background:#f5f6fa;font:16px system-ui;color:#232635}main{display:flex;justify-content:space-between}figure{margin:0;text-align:center}img{width:192px;height:192px}img.ios{border-radius:22%}figcaption{margin-top:14px;font-weight:600}</style><main>${cards.map(([name, bytes]) => `<figure><img class="${name.startsWith('iPhone') ? 'ios' : ''}" src="data:image/png;base64,${bytes.toString('base64')}"/><figcaption>${name}</figcaption></figure>`).join('')}</main>`,
    );
    const output = path.join(root, 'test-results/icon-backgrounds/preview.png');
    await mkdir(path.dirname(output), { recursive: true });
    await page.screenshot({ path: output });
    console.log('Preview: ' + output);
  }
} finally {
  await browser.close();
}
console.log(
  `Verified ${images.length} icon images, including rounded corners, ${background} backgrounds, and Store/adaptive settings.`,
);
