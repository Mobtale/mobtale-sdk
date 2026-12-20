export async function signInToDashboard(page, config, token) {
  await page.goto(`${config.dashboardUrl}/login`);
  await page.fill("#token", token);
  await Promise.all([page.waitForURL((url) => !url.pathname.startsWith("/login")), page.click("button[type=submit]")]);
}
