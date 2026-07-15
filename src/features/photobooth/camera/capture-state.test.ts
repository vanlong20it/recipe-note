import { captureStateReducer } from '@/src/features/photobooth/camera/capture-state';
import { describe, expect, it } from '@jest/globals';

describe('captureStateReducer', () => {
  it('moves through countdown, capture, interval and review', () => {
    let state = captureStateReducer({ status: 'idle' }, { type: 'prepare' });
    state = captureStateReducer(state, { type: 'countdown', remaining: 3, slotIndex: 0 });
    expect(state).toEqual({ status: 'countdown', remaining: 3, slotIndex: 0 });
    state = captureStateReducer(state, { type: 'capture', slotIndex: 0 });
    state = captureStateReducer(state, { type: 'interval', remaining: 2, slotIndex: 1 });
    state = captureStateReducer(state, { type: 'review' });
    expect(state).toEqual({ status: 'reviewing' });
  });
});
