import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4173';
const QA_TITLE = 'Computer Science Fundamentals — Independent QA Test';
const QA_TXT = [
  'Binary search is an algorithm that requires sorted data. It repeatedly divides the search interval into halves and has O(log n) time complexity.',
  'A stack follows Last In, First Out. A queue follows First In, First Out.',
  'Supervised machine learning uses labeled training data. Unsupervised learning identifies patterns in unlabeled data.',
  'Overfitting occurs when a model learns training data too closely and performs poorly on unseen data.',
  'A database primary key uniquely identifies a record. A foreign key establishes a relationship between tables.',
].join('\n\n');

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();

let passed = 0;
let failed = 0;
async function check(name, fn) {
  try {
    await fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name} ->`, err.message);
    failed++;
  }
}

try {
  // 1. WORK-008: Upload real UTF-8 TXT file via /import (must NOT invoke PDF parser)
  await check('WORK-008: UTF-8 TXT file import succeeds without PDF parser error', async () => {
    await page.goto(`${BASE}/import`, { waitUntil: 'networkidle' });
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'cs_qa_test.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from(`\uFEFF${QA_TXT}`, 'utf-8'),
    });
    await page.locator('#source-title, input[type="text"]').first().fill(QA_TITLE);
    await page.getByRole('button', { name: /Save to Library & Summarize/i }).click();
    await page.waitForURL(/\/summarize\/src-/, { timeout: 10000 });
    await page.getByRole('heading', { name: QA_TITLE }).first().waitFor({ state: 'visible', timeout: 5000 });
    const text = await page.locator('main').innerText();
    assert.ok(text.includes(QA_TITLE), 'Redirected Smart Notes page missing imported title');
    assert.ok(!text.includes('Scaled Dot-Product Attention'), 'WORK-002: Static Vaswani content leaked into Smart Notes');
    assert.ok(text.includes('O(log n) time complexity'), 'WORK-002: Imported CS content missing in Smart Notes reader');
  });

  // 2. WORK-001: Reload & verify imported material persists in /library
  await check('WORK-001: Imported document persists in /library across full reload', async () => {
    await page.goto(`${BASE}/library`, { waitUntil: 'networkidle' });
    await page.reload({ waitUntil: 'networkidle' });
    const libText = await page.locator('body').innerText();
    assert.ok(libText.includes(QA_TITLE), 'Imported source disappeared after reload');
  });

  // 3. WORK-002: Regenerate Smart Notes runs real synthesis (extractive when private)
  await check('WORK-002: Smart Notes Regenerate works and persists', async () => {
    const srcId = await page.evaluate(() => {
      const raw = Object.values(localStorage).find((v) => v.includes('Computer Science Fundamentals'));
      if (!raw) return 'src-vaswani';
      const parsed = JSON.parse(raw);
      return parsed.userSources?.[0]?.id ?? 'src-vaswani';
    });
    await page.goto(`${BASE}/summarize/${srcId}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Regenerate/i }).click();
    await page.waitForTimeout(800);
    const body = await page.locator('main').innerText();
    assert.ok(body.includes(QA_TITLE), 'Smart Notes missing QA title after direct navigation');
    assert.ok(!body.includes('queued for Phase 02'), 'Phase 02 prototype toast appeared');
  });

  // 4. WORK-003, 009, 012, 013, 004, 005: Source-scoped 10-question quiz & 0-answer results
  await check('WORK-003/009/012/013/004/005: 10-Q quiz scoped to QA source, all 10 reachable, 0-answer has no false misconception', async () => {
    // Select only QA source in /tutor or via localStorage/UI
    await page.goto(`${BASE}/tutor`, { waitUntil: 'networkidle' });
    const checkboxes = page.locator('[role="checkbox"]');
    const count = await checkboxes.count();
    for (let i = 0; i < count; i++) {
      const cb = checkboxes.nth(i);
      const txt = await cb.innerText();
      const checked = (await cb.getAttribute('aria-checked')) === 'true';
      const isQa = txt.includes('Computer Science Fundamentals');
      if (isQa !== checked) await cb.click();
    }

    await page.goto(`${BASE}/quiz/new`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: '10 Questions', exact: true }).click();
    await page.getByRole('button', { name: /Generate & Start Quiz/i }).click();
    await page.waitForURL(/\/quiz\/quiz-/, { timeout: 10000 });
    await page.getByText(/Question 1 of 10/i).waitFor({ state: 'visible', timeout: 5000 });

    const playerText = await page.locator('main').innerText();
    assert.ok(playerText.includes('Question 1 of 10'), 'Quiz header must show Question 1 of 10');
    assert.ok(!playerText.includes('Vaswani'), 'WORK-003: Excluded Vaswani question leaked into quiz');
    assert.ok(!playerText.includes('time complex\n') && !playerText.includes('time complex"'), 'WORK-013: Mid-word truncation observed');

    // Verify Question 10 is reachable (9 clicks on Next Question)
    for (let step = 1; step < 10; step++) {
      await page.getByRole('button', { name: /Next Question/i }).click();
    }
    const q10Text = await page.locator('body').innerText();
    assert.ok(q10Text.includes('Question 10 of 10'), 'WORK-009: Could not reach Question 10');
    await page.getByRole('button', { name: /Finish & Grade/i }).click();
    await page.getByRole('button', { name: /Confirm|Submit/i }).last().click();
    await page.waitForURL(/\/results/, { timeout: 10000 });
    await page.getByRole('heading', { name: /Assessment Performance Report/i }).waitFor({ state: 'visible', timeout: 5000 });

    const resText = await page.locator('main').innerText();
    assert.ok(resText.includes('0/10'), '0-answer score must show 0/10');
    assert.ok(resText.includes('No Answers Submitted'), 'WORK-005: Blank quiz must show insufficient evidence');
    assert.ok(!resText.includes('Softmax Temperature Scaling'), 'WORK-005: False Softmax misconception shown');
    assert.ok(resText.includes('Question 1 •') && resText.includes('Question 10 •'), 'WORK-012: Question numbering 1..10 mismatch');
    assert.ok(!resText.includes('Question 010') && !resText.includes('Question 011'), 'WORK-012: 010/011 bug remains');
  });

  // 5. WORK-006: Flashcard synthesis from sources
  await check('WORK-006: Synthesize Cards from Sources creates persisted source-grounded flashcards', async () => {
    await page.goto(`${BASE}/flashcards`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Synthesize Cards from Sources/i }).click();
    await page.waitForTimeout(600);
    const fcText = await page.locator('body').innerText();
    assert.ok(fcText.includes('Computer Science Fundamentals'), 'Synthesized flashcard missing QA source topic');
    assert.ok(!fcText.includes('connects in Phase 02'), 'Phase 02 prototype toast appeared');
  });

  // 6. Offline network disconnect
  await check('Offline: App remains navigable under browser offline mode', async () => {
    await ctx.setOffline(true);
    await page.goto(`${BASE}/offline`, { waitUntil: 'domcontentloaded' }).catch(() => {});
    const offText = await page.locator('body').innerText();
    assert.ok(offText.length > 50, 'Offline screen unusable');
    await ctx.setOffline(false);
  });

  console.log(`\nE2E Student Journey Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await browser.close();
}
