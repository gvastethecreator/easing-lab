import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useHistory } from './useHistory';

describe('useHistory', () => {
  it('records committed changes and supports undo and redo', () => {
    const { result } = renderHook(() => useHistory({ value: 1 }));

    act(() => {
      result.current.set({ value: 2 });
      result.current.set({ value: 3 });
    });

    expect(result.current.state).toEqual({ value: 3 });
    expect(result.current.canUndo).toBe(true);
    expect(result.current.canRedo).toBe(false);

    act(() => {
      result.current.undo();
    });

    expect(result.current.state).toEqual({ value: 2 });
    expect(result.current.canRedo).toBe(true);

    act(() => {
      result.current.redo();
    });

    expect(result.current.state).toEqual({ value: 3 });
  });

  it('does not add transient changes to history', () => {
    const { result } = renderHook(() => useHistory({ value: 1 }));

    act(() => {
      result.current.set({ value: 2 }, false);
    });

    expect(result.current.state).toEqual({ value: 2 });
    expect(result.current.historyState.past).toEqual([]);
    expect(result.current.canUndo).toBe(false);
  });

  it('ignores equivalent states and respects the history limit', () => {
    const { result } = renderHook(() => useHistory({ value: 0 }, 2));

    act(() => {
      result.current.set({ value: 0 });
      result.current.set({ value: 1 });
      result.current.set({ value: 2 });
      result.current.set({ value: 3 });
    });

    expect(result.current.historyState.past).toEqual([{ value: 1 }, { value: 2 }]);
    expect(result.current.state).toEqual({ value: 3 });
  });
});
