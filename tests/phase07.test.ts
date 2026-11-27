import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import ClickSpark from '../src/components/animations/ClickSpark';
import CountUp from '../src/components/animations/CountUp';
import DecryptedText from '../src/components/animations/DecryptedText';
import ElectricBorder from '../src/components/animations/ElectricBorder';
import Folder from '../src/components/animations/Folder';
import GlareHover from '../src/components/animations/GlareHover';
import Magnet from '../src/components/animations/Magnet';
import RotatingText from '../src/components/animations/RotatingText';
import StarBorder from '../src/components/animations/StarBorder';
import TrueFocus from '../src/components/animations/TrueFocus';

describe('Phase 07 — React Bits Integration & Registry Integrity', () => {
  it('registers @react-bits in components.json', () => {
    const raw = fs.readFileSync(path.resolve('components.json'), 'utf-8');
    const cfg = JSON.parse(raw) as { registries?: Record<string, string> };
    expect(cfg.registries?.['@react-bits']).toBe('https://reactbits.dev/r/{name}.json');
  });

  it('exports all 10 installed React Bits components cleanly', () => {
    const components = [
      ClickSpark,
      CountUp,
      DecryptedText,
      ElectricBorder,
      Folder,
      GlareHover,
      Magnet,
      RotatingText,
      StarBorder,
      TrueFocus,
    ];
    for (const Comp of components) {
      expect(Comp).toBeTruthy();
      expect(['function', 'object']).toContain(typeof Comp);
    }
  });
});
