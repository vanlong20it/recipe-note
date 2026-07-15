import type { CaptureState } from '@/src/features/photobooth/types/photobooth';

export type CaptureAction =
  | { type: 'prepare' }
  | { type: 'countdown'; remaining: number; slotIndex: number }
  | { type: 'capture'; slotIndex: number }
  | { type: 'interval'; remaining: number; slotIndex: number }
  | { type: 'review' }
  | { type: 'complete' }
  | { type: 'fail'; message: string }
  | { type: 'reset' };

export function captureStateReducer(
  _state: CaptureState,
  action: CaptureAction,
): CaptureState {
  switch (action.type) {
    case 'prepare':
      return { status: 'preparing' };
    case 'countdown':
      return {
        status: 'countdown',
        remaining: action.remaining,
        slotIndex: action.slotIndex,
      };
    case 'capture':
      return { status: 'capturing', slotIndex: action.slotIndex };
    case 'interval':
      return {
        status: 'interval',
        remaining: action.remaining,
        slotIndex: action.slotIndex,
      };
    case 'review':
      return { status: 'reviewing' };
    case 'complete':
      return { status: 'completed' };
    case 'fail':
      return { status: 'failed', message: action.message };
    case 'reset':
      return { status: 'idle' };
  }
}
