import { describe, expect, it } from 'vitest';
import { VIEW_TABS, getAnimationEngineLabel, getViewFromHash } from './animationConfig';

describe('animationConfig', () => {
  it('mantiene una tab dedicada para cada motor', () => {
    expect(VIEW_TABS.map((tab) => tab.id)).toEqual(['cubic', 'gsap', 'motion', 'animejs', 'three']);
    expect(getAnimationEngineLabel('three')).toBe('Three.js');
  });

  it('restaura vistas compartidas desde el hash y rechaza valores desconocidos', () => {
    expect(getViewFromHash('#motion')).toBe('motion');
    expect(getViewFromHash('three')).toBe('three');
    expect(getViewFromHash('#unknown')).toBe('cubic');
  });
});
