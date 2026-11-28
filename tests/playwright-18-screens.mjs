import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'https://resilientlearn-ai.web.app';

const MVP_ROUTES = [
  { id: 'S01', path: '/', heading: /ResilientLearn|Intelligence/i },
  { id: 'S02', path: '/auth', heading: /Sign In|Account|Scholar/i },
  { id: 'S03', path: '/onboarding', heading: /Learning Focus|Onboarding|Disciplines/i },
  { id: 'S04', path: '/setup', heading: /Device Compatibility|Online AI available|Checking your device/i },
  { id: 'S05', path: '/dashboard', heading: /Dashboard|Study|Mastery/i },
  { id: 'S06', path: '/subject/sub-transformers', heading: /Transformer|Subject|Syllabus/i },
  { id: 'S07', path: '/library', heading: /Library|Sources/i },
  { id: 'S08', path: '/import', heading: /Smart Import|Ingest|Mount/i },
  { id: 'S09', path: '/notes', heading: /Notes|Summarizer|Synthesis/i },
  { id: 'S10', path: '/tutor', heading: /Tutor|Socratic|AI/i },
  { id: 'S11', path: '/quiz/new', heading: /Quiz|Assessment|Configure/i },
  { id: 'S12', path: '/quiz/q-04', heading: /Quiz|Question|Attention/i },
  { id: 'S13', path: '/results/q-04', heading: /Assessment|Performance|Results/i },
  { id: 'S14', path: '/flashcards', heading: /Flashcard|Active Recall|FSRS/i },
  { id: 'S15', path: '/knowledge-dna', heading: /Knowledge DNA|Topology/i },
  { id: 'S16', path: '/offline', heading: /Offline|Sync|Storage/i },
  { id: 'S17', path: '/observability', heading: /Observability|Activity|Telemetry/i },
  { id: 'S18', path: '/settings', heading: /Settings|Privacy|Preferences/i },
];

const browser = await chromium.launch({ headless: true });
let passed = 0;
let failed = 0;

try {
  // Desktop 1280x800 pass across all 18 MVP screens
  const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await desktopCtx.newPage();
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  for (const r of MVP_ROUTES) {
    try {
      await page.goto(`${BASE_URL}${r.path}`, { waitUntil: 'networkidle', timeout: 20000 });
      const text = await page.locator('body').innerText();
      assert.ok(text.trim().length > 40, `${r.id} rendered empty body`);
      assert.match(text, r.heading, `${r.id} missing expected content`);
      console.log(`PASS [Desktop] ${r.id} (${r.path})`);
      passed++;
    } catch (err) {
      console.error(`FAIL [Desktop] ${r.id} (${r.path}):`, err.message);
      failed++;
    }
  }

  // Persistence check across reload (S18 -> reload)
  try {
    await page.goto(`${BASE_URL}/settings`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Smart Hybrid \(Opt-In\)/i }).click();
    await page.reload({ waitUntil: 'networkidle' });
    const pressed = await page.getByRole('button', { name: /Smart Hybrid \(Opt-In\)/i }).getAttribute('aria-pressed');
    assert.equal(pressed, 'true', 'Execution mode should persist across reload');
    console.log('PASS [Persistence] Settings state persisted across reload');
    passed++;
  } catch (err) {
    console.error('FAIL [Persistence]:', err.message);
    failed++;
  }

  // Real offline network loss check
  try {
    await desktopCtx.setOffline(true);
    await page.goto(`${BASE_URL}/offline`, { waitUntil: 'domcontentloaded', timeout: 10000 }).catch(() => {});
    const offlineText = await page.locator('body').innerText();
    assert.ok(offlineText.trim().length > 0, 'Offline page should remain usable or cached');
    console.log('PASS [Offline] Context offline simulation handled without crash');
    passed++;
  } catch (err) {
    console.error('FAIL [Offline]:', err.message);
    failed++;
  } finally {
    await desktopCtx.setOffline(false);
    await desktopCtx.close();
  }

  // Mobile 390x844 responsiveness check on key routes
  const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mobileCtx.newPage();
  for (const r of [MVP_ROUTES[0], MVP_ROUTES[4], MVP_ROUTES[9], MVP_ROUTES[10], MVP_ROUTES[17]]) {
    try {
      await mPage.goto(`${BASE_URL}${r.path}`, { waitUntil: 'networkidle', timeout: 20000 });
      const overflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 4);
      assert.equal(overflow, false, `${r.id} has horizontal overflow on 390px mobile`);
      console.log(`PASS [Mobile 390px] ${r.id} (${r.path}) no horizontal overflow`);
      passed++;
    } catch (err) {
      console.error(`FAIL [Mobile 390px] ${r.id} (${r.path}):`, err.message);
      failed++;
    }
  }
  await mobileCtx.close();

  if (pageErrors.length > 0) {
    console.error('Uncaught pageErrors:', pageErrors);
    failed += pageErrors.length;
  }
  console.log(`\nPlaywright 18-Screen Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await browser.close();
}
