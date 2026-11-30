import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { MOTION_DURATIONS, MOTION_EASINGS, getMotionDuration } from '../src/styles/motion';

describe('Phase 07 & Apple Design — Motion Cleanup & Light-First Theme Integrity', () => {
  it('removes distracting React Bits animation directory', () => {
    const animDir = path.resolve('src/components/animations');
    expect(fs.existsSync(animDir)).toBe(false);
  });

  it('provides critically damped spring tokens and reduced-motion helper', () => {
    expect(MOTION_EASINGS.springGentle.bounce).toBe(0);
    expect(MOTION_EASINGS.springSnappy.bounce).toBe(0);
    expect(getMotionDuration(MOTION_DURATIONS.normal, true)).toBe(0.01);
    expect(getMotionDuration(MOTION_DURATIONS.normal, false)).toBe(MOTION_DURATIONS.normal);
  });

  it('defaults index.html and theme-init.js to Clean Alabaster light mode without OS dark override', () => {
    const html = fs.readFileSync(path.resolve('index.html'), 'utf-8');
    expect(html).toContain('data-theme="light"');
    expect(html).toContain('class="clean-alabaster"');

    const initScript = fs.readFileSync(path.resolve('public/theme-init.js'), 'utf-8');
    expect(initScript).not.toContain('prefers-color-scheme');
    expect(initScript).toContain("applyLightFallback");
  });

  it('defines light tokens on :root and dark tokens only under [data-theme=\'dark\']', () => {
    const tokens = fs.readFileSync(path.resolve('src/styles/tokens.css'), 'utf-8');
    const lightBlockIdx = tokens.indexOf(':root,\n[data-theme=\'light\']');
    const lightBlockIdxCrLf = tokens.indexOf(':root,\r\n[data-theme=\'light\']');
    expect(Math.max(lightBlockIdx, lightBlockIdxCrLf)).toBeGreaterThan(-1);
    expect(tokens).not.toMatch(/:root,\s*\[data-theme='dark'\]/);
  });

  it('supports prefers-reduced-motion, prefers-reduced-transparency, and prefers-contrast in index.css', () => {
    const css = fs.readFileSync(path.resolve('src/styles/index.css'), 'utf-8');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('@media (prefers-reduced-transparency: reduce)');
    expect(css).toContain('@media (prefers-contrast: more)');
  });
});
