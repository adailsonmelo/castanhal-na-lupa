const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');

const pageUrls = [
  { label: 'início', href: pathToFileURL(path.resolve('index.html')).href, hasMenu: true },
  { label: 'lista de contratações', href: pathToFileURL(path.resolve('contratacoes/index.html')).href, hasMenu: false },
  { label: 'contratação 014/2026', href: pathToFileURL(path.resolve('contratacoes/014-2026/index.html')).href, hasMenu: false },
  { label: 'obras em apuração', href: pathToFileURL(path.resolve('obras/index.html')).href, hasMenu: false }
];
const viewports = [320, 360, 390, 430, 768, 1440];
const failures = [];

async function audit(page, label) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  for (const violation of results.violations) {
    failures.push(`${label}: ${violation.id} (${violation.impact}) — ${violation.help}`);
    for (const node of violation.nodes) {
      failures.push(`  ${node.target.join(', ')}`);
      if (node.failureSummary) failures.push(`    ${node.failureSummary.replace(/\s+/g, ' ')}`);
    }
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    for (const target of pageUrls) {
      for (const width of viewports) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(target.href, { waitUntil: 'domcontentloaded' });
        await audit(page, `${target.label}, ${width}px`);

        if (target.hasMenu && width <= 680) {
          await page.locator('.menu-toggle').click();
          await audit(page, `${target.label}, ${width}px, menu aberto`);
        }
      }
    }
  } finally {
    await browser.close();
  }

  if (failures.length) {
    console.error('Falhas de acessibilidade encontradas pelo axe:');
    console.error(failures.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`axe: nenhuma violação nas ${pageUrls.length} páginas e ${viewports.length} larguras, incluindo estados do menu.`);
  }
})();
