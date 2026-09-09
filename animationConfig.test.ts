import { describe, expect, it } from 'vitest';
import { VIEW_TABS, getAnimationEngineLabel, getViewFromHash } from './animationConfig';

describe('animationConfig', () => {
  it('keeps a dedicated tab for every engine', () => {
    expect(VIEW_TABS.map((tab) => tab.id)).toEqual(['cubic', 'gsap', 'motion', 'animejs', 'three']);
    expect(getAnimationEngineLabel('three')).toBe('Three.js');
  });

  it('restores shared views from the hash and rejects unknown values', () => {
    expect(getViewFromHash('#motion')).toBe('motion');
    expect(getViewFromHash('three')).toBe('three');
    expect(getViewFromHash('#unknown')).toBe('cubic');
  });
});
