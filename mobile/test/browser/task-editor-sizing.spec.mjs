import { test, expect } from '@playwright/test';
import { openView } from './navigation.mjs';
import { layoutProject } from './fixtures/layout-project.mjs';

test('keeps the tablet editor actions above the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1032, height: 1376 });
  await page.goto('/');
  await page.getByRole('button', { name: '＋ 새 프로젝트', exact: true }).click();
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--editor-viewport-height', '1031px');
    document.documentElement.style.setProperty('--editor-bottom', '345px');
  });
  const footer = await page.locator('#editor .dialog-actions').boundingBox();
  expect(footer.y).toBeGreaterThanOrEqual(0);
  expect(footer.y + footer.height).toBeLessThanOrEqual(1032);
});

test('leaves room for a complete input and actions above the landscape keyboard', async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/');
  await page.getByRole('button', { name: '＋ 새 프로젝트', exact: true }).click();
  await page.evaluate(() => {
    const style = document.documentElement.style;
    style.setProperty('--safe-area-inset-left', '47px');
    style.setProperty('--safe-area-inset-right', '47px');
    style.setProperty('--safe-area-inset-bottom', '21px');
    style.setProperty('--editor-viewport-height', '190px');
    style.setProperty('--editor-bottom', '200px');
  });
  const body = page.locator('#editorBody');
  const field = body.locator('[name="name"]');
  await field.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const bodyBox = await body.boundingBox();
  const fieldBox = await field.boundingBox();
  const footerBox = await page.locator('#editor .dialog-actions').boundingBox();
  expect(fieldBox.y).toBeGreaterThanOrEqual(bodyBox.y - 1);
  expect(fieldBox.y + fieldBox.height).toBeLessThanOrEqual(bodyBox.y + bodyBox.height + 1);
  expect(footerBox.y + footerBox.height).toBeLessThanOrEqual(190);
  await expect(page.locator('#submitEditor')).toBeVisible();
});

test('task editor controls fit iPhone portrait and landscape, safe areas and keyboard sizes', async ({
  page,
}, info) => {
  test.setTimeout(90000);
  const p = layoutProject();
  p.members[0].name = '플랫폼서비스담당자'.repeat(8);
  await page.goto('/');
  await page.locator('#importFile').setInputFiles({
    name: 'sizing.pmcanvas',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(p)),
  });
  await expect(page.locator('#activeProjectName')).toHaveText(p.name);
  await openView(page, 'tasks');
  for (const [width, height] of [
    [375, 667],
    [390, 844],
    [320, 568],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.locator('.page-head [data-action="task"]').click();
    await page.locator('#editor [name=name]').fill('iPhone 업무 입력');
    await page.locator('#editor [name=itemTitle]').fill('세부 작업');
    const boxes = await page.locator('#editor').evaluate((root) =>
      [...root.querySelectorAll('input,select,textarea,button')]
        .filter((el) => el.getBoundingClientRect().width)
        .map((el) => {
          const b = el.getBoundingClientRect(),
            parent = el.parentElement.getBoundingClientRect();
          return {
            name: el.name || el.id,
            type: el.type,
            width: b.width,
            outside:
              b.left < parent.left - 1 ||
              b.right > parent.right + 1 ||
              b.left < -1 ||
              b.right > innerWidth + 1,
          };
        }),
    );
    expect(boxes.filter((b) => b.outside)).toEqual([]);
    const controls = boxes.filter((b) =>
      ['name', 'owner', 'start', 'end', 'itemTitle', 'itemHours', 'parentId', 'phase'].includes(
        b.name,
      ),
    );
    expect(controls.length).toBe(8);
    for (const name of ['start', 'end'])
      expect(
        controls.find((control) => control.name === name).width,
        name + ' at ' + width,
      ).toBeGreaterThan(160);
    expect(await page.locator('#editor [name=owner]').inputValue()).toBe(p.members[0].id);
    await page.locator('#editor [name=owner]').selectOption(p.members[1].id);
    expect(await page.locator('#editor [name=owner]').inputValue()).toBe(p.members[1].id);
    await page.locator('#editor .task-details').evaluate((el) => {
      el.open = true;
    });
    const multiple = await page.locator('#editor [name=predecessor]').boundingBox();
    expect(multiple.height).toBeGreaterThan(100);
    await page.screenshot({ path: info.outputPath('task-editor-' + width + '.png') });
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--safe-area-inset-top', '47px');
      document.documentElement.style.setProperty('--safe-area-inset-bottom', '34px');
    });
    await page.setViewportSize({ width, height: 360 });
    await page.locator('#editor [name=itemTitle]').focus();
    const footer = await page.locator('#editor .dialog-actions').boundingBox();
    expect(footer.y).toBeGreaterThanOrEqual(0);
    expect(footer.y + footer.height).toBeLessThanOrEqual(361);
    await expect(page.locator('#submitEditor')).toBeVisible();
    await page.getByRole('button', { name: '입력 취소', exact: true }).click();
    await page.getByRole('button', { name: '버리기', exact: true }).click();
  }
});
