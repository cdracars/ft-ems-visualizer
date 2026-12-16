const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route(/\.stl$/i, route => route.abort());
  await page.goto('/');
  // Keep the application's projection and export paths, with a renderer adapter
  // so these checks do not depend on GPU availability or downloadable meshes.
  await page.evaluate(() => {
    document.getElementById('view-3d').style.display = 'block';
    currentView = '3d';
    camera3d = { updateProjectionMatrix() {} };
    topDownCamera = { updateProjectionMatrix() {} };
    renderer3d = { setSize() {}, render(scene, camera) { window.exportedCamera = camera; }, domElement: { toDataURL() { return 'data:image/png;base64,'; } } };
    refresh3DScene = () => {};
  });
});

test('model and custom-frame changes recalculate the active 3D projection', async ({ page }) => {
  await page.selectOption('#printer', 'sw');
  const fits = () => page.evaluate(() => ({
    width: topDownCamera.right - topDownCamera.left,
    height: topDownCamera.top - topDownCamera.bottom,
    frameWidth: printer.w, frameHeight: printer.h,
  }));
  let projection = await fits();
  expect(projection.width).toBeGreaterThanOrEqual(projection.frameWidth);
  expect(projection.height).toBeGreaterThanOrEqual(projection.frameHeight);
  await page.selectOption('#printer', 'custom');
  await page.locator('#custom-frame-width').fill('740');
  await page.locator('#custom-frame-height').fill('480');
  await page.getByRole('button', { name: 'Apply custom frame' }).click();
  projection = await fits();
  expect(projection.width).toBeGreaterThanOrEqual(740);
  expect(projection.height).toBeGreaterThanOrEqual(480);
});

test('3D PNG export uses the camera selected by the current view', async ({ page }) => {
  const cameras = await page.evaluate(() => {
    HTMLAnchorElement.prototype.click = function () {};
    topDown3D = true;
    exportImage();
    const topDown = window.exportedCamera === topDownCamera;
    topDown3D = false;
    exportImage();
    return { topDown, perspective: window.exportedCamera === camera3d };
  });
  expect(cameras).toEqual({ topDown: true, perspective: true });
});
