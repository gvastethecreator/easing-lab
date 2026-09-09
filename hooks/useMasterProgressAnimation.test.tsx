import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMasterProgressAnimation } from './useMasterProgressAnimation';

const driver = vi.hoisted(() => ({
  play: vi.fn(),
  pause: vi.fn(),
  dispose: vi.fn(),
}));

vi.mock('../animation/progressDrivers', () => ({
  createProgressDriver: vi.fn().mockResolvedValue(driver),
}));

const setVisibility = (value: DocumentVisibilityState) => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value });
  document.dispatchEvent(new Event('visibilitychange'));
};

describe('useMasterProgressAnimation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setVisibility('visible');
  });

  it('pauses the driver while hidden and resumes it when visible', async () => {
    const progressRef = { current: { progress: 0 } };
    const { unmount } = renderHook(() =>
      useMasterProgressAnimation({
        progressRef,
        p1: { x: 0.25, y: 0.1 },
        p2: { x: 0.25, y: 1 },
        duration: 1,
        isPlaying: true,
        engine: 'gsap',
      })
    );

    await waitFor(() => expect(driver.play).toHaveBeenCalledTimes(1));

    act(() => setVisibility('hidden'));
    expect(driver.pause).toHaveBeenCalledTimes(1);

    act(() => setVisibility('visible'));
    expect(driver.play).toHaveBeenCalledTimes(2);

    unmount();
    expect(driver.dispose).toHaveBeenCalledTimes(1);
  });
});
