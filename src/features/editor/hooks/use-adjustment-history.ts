import {
  areImageAdjustmentsEqual,
} from '@/src/features/editor/engine/filter-adjustments';
import {
  beginEditorHistoryTransaction,
  commitEditorHistory,
  commitEditorHistoryTransaction,
  createEditorHistory,
  previewEditorHistoryTransaction,
  redoEditorHistory,
  undoEditorHistory,
  type EditorHistoryTransaction,
} from '@/src/features/editor/engine/editor-history';
import type { ImageAdjustments } from '@/src/features/editor/types/editor-document';
import { useCallback, useRef, useState } from 'react';

export function useAdjustmentHistory(initial: ImageAdjustments) {
  const [history, setHistory] = useState(() => createEditorHistory(initial));
  const transaction = useRef<
    EditorHistoryTransaction<ImageAdjustments> | undefined
  >(undefined);

  const beginChange = useCallback(() => {
    transaction.current = beginEditorHistoryTransaction(history);
  }, [history]);

  const previewChange = useCallback((next: ImageAdjustments) => {
    const active = transaction.current;
    if (!active) return;
    transaction.current = previewEditorHistoryTransaction(
      active,
      next,
      areImageAdjustmentsEqual,
    );
    setHistory(transaction.current.history);
  }, []);

  const commitChange = useCallback(() => {
    const active = transaction.current;
    if (!active) return;
    const next = commitEditorHistoryTransaction(
      active,
      areImageAdjustmentsEqual,
    );
    transaction.current = undefined;
    setHistory(next);
  }, []);

  const commit = useCallback((next: ImageAdjustments) => {
    transaction.current = undefined;
    setHistory((current) =>
      commitEditorHistory(current, next, areImageAdjustmentsEqual),
    );
  }, []);

  const undo = useCallback(() => {
    transaction.current = undefined;
    setHistory(undoEditorHistory);
  }, []);
  const redo = useCallback(() => {
    transaction.current = undefined;
    setHistory(redoEditorHistory);
  }, []);

  return {
    adjustments: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    beginChange,
    previewChange,
    commitChange,
    commit,
    undo,
    redo,
  };
}
