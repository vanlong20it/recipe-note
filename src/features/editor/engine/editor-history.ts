export const DEFAULT_EDITOR_HISTORY_LIMIT = 50;

export type EditorHistory<T> = {
  past: T[];
  present: T;
  future: T[];
};

export type EditorHistoryTransaction<T> = {
  baseline: T;
  history: EditorHistory<T>;
};

export type EditorHistoryEquality<T> = (left: T, right: T) => boolean;

export function createEditorHistory<T>(present: T): EditorHistory<T> {
  return { past: [], present, future: [] };
}

export function commitEditorHistory<T>(
  history: EditorHistory<T>,
  present: T,
  areEqual: EditorHistoryEquality<T>,
  limit = DEFAULT_EDITOR_HISTORY_LIMIT,
): EditorHistory<T> {
  if (areEqual(present, history.present)) return history;

  return {
    past: appendSnapshot(history.past, history.present, limit),
    present,
    future: [],
  };
}

export function undoEditorHistory<T>(
  history: EditorHistory<T>,
): EditorHistory<T> {
  const previous = history.past.at(-1);
  if (previous === undefined) return history;

  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  };
}

export function redoEditorHistory<T>(
  history: EditorHistory<T>,
  limit = DEFAULT_EDITOR_HISTORY_LIMIT,
): EditorHistory<T> {
  const [next, ...remainingFuture] = history.future;
  if (next === undefined) return history;

  return {
    past: appendSnapshot(history.past, history.present, limit),
    present: next,
    future: remainingFuture,
  };
}

export function beginEditorHistoryTransaction<T>(
  history: EditorHistory<T>,
): EditorHistoryTransaction<T> {
  return { baseline: history.present, history };
}

export function previewEditorHistoryTransaction<T>(
  transaction: EditorHistoryTransaction<T>,
  present: T,
  areEqual: EditorHistoryEquality<T>,
): EditorHistoryTransaction<T> {
  if (areEqual(present, transaction.history.present)) return transaction;

  return {
    ...transaction,
    history: { ...transaction.history, present },
  };
}

export function commitEditorHistoryTransaction<T>(
  transaction: EditorHistoryTransaction<T>,
  areEqual: EditorHistoryEquality<T>,
  limit = DEFAULT_EDITOR_HISTORY_LIMIT,
): EditorHistory<T> {
  if (areEqual(transaction.baseline, transaction.history.present)) {
    return transaction.history;
  }

  return {
    past: appendSnapshot(
      transaction.history.past,
      transaction.baseline,
      limit,
    ),
    present: transaction.history.present,
    future: [],
  };
}

function appendSnapshot<T>(past: T[], snapshot: T, limit: number) {
  const next = [...past, snapshot];
  const maximum = Math.max(0, limit);
  return next.length > maximum ? next.slice(next.length - maximum) : next;
}
