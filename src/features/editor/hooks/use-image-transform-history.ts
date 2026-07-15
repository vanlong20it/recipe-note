import {
  commitEditorHistory,
  createEditorHistory,
  redoEditorHistory,
  undoEditorHistory,
} from '@/src/features/editor/engine/editor-history';
import {
  areImageTransformsEqual,
  flipImageTransform,
  rotateImageTransform,
} from '@/src/features/editor/engine/image-transform';
import { triggerEditorTransformHaptic } from '@/src/features/editor/services/editor-haptics';
import type { ImageTransform } from '@/src/features/editor/types/editor-document';
import { useCallback, useState } from 'react';

export function useImageTransformHistory(initialTransform: ImageTransform) {
  const [history, setHistory] = useState(() =>
    createEditorHistory(initialTransform),
  );

  const rotateLeft = useCallback(() => {
    setHistory((current) =>
      commitEditorHistory(
        current,
        rotateImageTransform(current.present, 'left'),
        areImageTransformsEqual,
      ),
    );
    triggerEditorTransformHaptic();
  }, []);

  const rotateRight = useCallback(() => {
    setHistory((current) =>
      commitEditorHistory(
        current,
        rotateImageTransform(current.present, 'right'),
        areImageTransformsEqual,
      ),
    );
    triggerEditorTransformHaptic();
  }, []);

  const flipHorizontal = useCallback(() => {
    setHistory((current) =>
      commitEditorHistory(
        current,
        flipImageTransform(current.present, 'horizontal'),
        areImageTransformsEqual,
      ),
    );
    triggerEditorTransformHaptic();
  }, []);

  const flipVertical = useCallback(() => {
    setHistory((current) =>
      commitEditorHistory(
        current,
        flipImageTransform(current.present, 'vertical'),
        areImageTransformsEqual,
      ),
    );
    triggerEditorTransformHaptic();
  }, []);

  const undo = useCallback(() => setHistory(undoEditorHistory), []);
  const redo = useCallback(() => setHistory(redoEditorHistory), []);
  const reset = useCallback(
    () =>
      setHistory((current) =>
        commitEditorHistory(
          current,
          initialTransform,
          areImageTransformsEqual,
        ),
      ),
    [initialTransform],
  );

  return {
    transform: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    rotateLeft,
    rotateRight,
    flipHorizontal,
    flipVertical,
    undo,
    redo,
    reset,
  };
}
