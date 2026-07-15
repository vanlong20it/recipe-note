import {
  DEFAULT_EDITOR_HISTORY_LIMIT,
  beginEditorHistoryTransaction,
  commitEditorHistory,
  commitEditorHistoryTransaction,
  createEditorHistory,
  previewEditorHistoryTransaction,
  redoEditorHistory,
  undoEditorHistory,
} from '@/src/features/editor/engine/editor-history';
import { expect, it } from '@jest/globals';

const numbersAreEqual = (left: number, right: number) => left === right;

it('supports undo and redo and clears future after a new action', () => {
  const first = commitEditorHistory(
    createEditorHistory(0),
    1,
    numbersAreEqual,
  );
  const second = commitEditorHistory(first, 2, numbersAreEqual);
  const undone = undoEditorHistory(second);

  expect(undone.present).toBe(1);
  expect(redoEditorHistory(undone).present).toBe(2);

  const branched = commitEditorHistory(undone, 3, numbersAreEqual);
  expect(branched.present).toBe(3);
  expect(branched.future).toEqual([]);
});

it('does not add duplicate snapshots', () => {
  const history = createEditorHistory(1);
  expect(commitEditorHistory(history, 1, numbersAreEqual)).toBe(history);
});

it('keeps only the newest 50 history states', () => {
  let history = createEditorHistory(0);

  for (let value = 1; value <= 75; value += 1) {
    history = commitEditorHistory(history, value, numbersAreEqual);
  }

  expect(history.past).toHaveLength(DEFAULT_EDITOR_HISTORY_LIMIT);
  expect(history.past[0]).toBe(25);
  expect(history.present).toBe(75);
});

it('commits many slider previews as one history item', () => {
  let transaction = beginEditorHistoryTransaction(createEditorHistory(0));

  for (let value = 1; value <= 100; value += 1) {
    transaction = previewEditorHistoryTransaction(
      transaction,
      value,
      numbersAreEqual,
    );
  }

  const history = commitEditorHistoryTransaction(
    transaction,
    numbersAreEqual,
  );
  expect(history.past).toEqual([0]);
  expect(history.present).toBe(100);
});
