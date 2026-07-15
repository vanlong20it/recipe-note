import type { PhotoboothLayout } from '@/src/features/photobooth/types/photobooth';

const verticalSlot = (id: string, y: number, height: number) => ({
  id,
  frame: { x: 0.08, y, width: 0.84, height },
  borderRadius: 0.02,
});

export const PHOTOBOOTH_LAYOUTS: readonly PhotoboothLayout[] = [
  {
    id: 'two-vertical',
    name: '2-photo strip',
    aspectRatio: 2 / 5,
    slots: [verticalSlot('one', 0.06, 0.41), verticalSlot('two', 0.53, 0.41)],
  },
  {
    id: 'three-vertical',
    name: '3-photo strip',
    aspectRatio: 2 / 6,
    slots: [
      verticalSlot('one', 0.04, 0.28),
      verticalSlot('two', 0.36, 0.28),
      verticalSlot('three', 0.68, 0.28),
    ],
  },
  {
    id: 'four-vertical',
    name: '4-photo strip',
    aspectRatio: 2 / 7,
    slots: [
      verticalSlot('one', 0.03, 0.215),
      verticalSlot('two', 0.275, 0.215),
      verticalSlot('three', 0.52, 0.215),
      verticalSlot('four', 0.765, 0.215),
    ],
  },
  {
    id: 'two-by-two',
    name: '2 × 2 grid',
    aspectRatio: 1,
    slots: [
      { id: 'one', frame: { x: 0.05, y: 0.05, width: 0.425, height: 0.425 }, borderRadius: 0.02 },
      { id: 'two', frame: { x: 0.525, y: 0.05, width: 0.425, height: 0.425 }, borderRadius: 0.02 },
      { id: 'three', frame: { x: 0.05, y: 0.525, width: 0.425, height: 0.425 }, borderRadius: 0.02 },
      { id: 'four', frame: { x: 0.525, y: 0.525, width: 0.425, height: 0.425 }, borderRadius: 0.02 },
    ],
  },
  {
    id: 'polaroid',
    name: 'Polaroid',
    aspectRatio: 4 / 5,
    slots: [
      { id: 'one', frame: { x: 0.07, y: 0.055, width: 0.86, height: 0.72 }, borderRadius: 0.01 },
    ],
  },
] as const;
