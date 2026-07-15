import {
  deleteRecipeAttachmentFiles,
  pickRecipeAttachments,
} from '@/src/features/recipes/attachments/recipe-attachment-files';
import type { RecipeAttachment } from '@/src/features/recipes/recipe-types';
import { useCallback, useEffect, useRef, useState } from 'react';

export function useRecipeAttachmentsForm(
  recipeId: string | undefined,
  existingAttachments: readonly RecipeAttachment[] | undefined
) {
  const [attachments, setAttachments] = useState<RecipeAttachment[]>([]);
  const [isPicking, setIsPicking] = useState(false);
  const [error, setError] = useState<string>();
  const attachmentsRef = useRef<RecipeAttachment[]>([]);
  const originalAttachmentsRef = useRef<readonly RecipeAttachment[]>([]);
  const initializedRecipeIdRef = useRef<string | undefined>(undefined);
  const isCommittedRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    attachmentsRef.current = attachments;
  }, [attachments]);

  useEffect(() => {
    if (
      !recipeId ||
      !existingAttachments ||
      initializedRecipeIdRef.current === recipeId
    ) {
      return;
    }

    initializedRecipeIdRef.current = recipeId;
    originalAttachmentsRef.current = existingAttachments;
    attachmentsRef.current = [...existingAttachments];
    setAttachments([...existingAttachments]);
  }, [existingAttachments, recipeId]);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      if (isCommittedRef.current) return;

      deleteRecipeAttachmentFiles(
        getStagedAttachments(
          attachmentsRef.current,
          originalAttachmentsRef.current
        )
      );
    };
  }, []);

  const addAttachments = useCallback(async () => {
    setError(undefined);
    setIsPicking(true);

    try {
      const pickedAttachments = await pickRecipeAttachments();
      if (!isMountedRef.current) {
        deleteRecipeAttachmentFiles(pickedAttachments);
        return;
      }

      setAttachments((current) =>
        normalizeOrder([...current, ...pickedAttachments])
      );
    } catch (pickError) {
      if (isMountedRef.current) {
        setError(
          pickError instanceof Error
            ? pickError.message
            : 'Could not add these files.'
        );
      }
    } finally {
      if (isMountedRef.current) setIsPicking(false);
    }
  }, []);

  const removeAttachment = useCallback((attachmentId: string) => {
    const attachment = attachmentsRef.current.find(
      (item) => item.id === attachmentId
    );
    if (!attachment) return;

    if (!originalAttachmentsRef.current.some((item) => item.id === attachmentId)) {
      deleteRecipeAttachmentFiles([attachment]);
    }

    setAttachments((current) =>
      normalizeOrder(current.filter((item) => item.id !== attachmentId))
    );
  }, []);

  const discardAttachments = useCallback(() => {
    deleteRecipeAttachmentFiles(
      getStagedAttachments(
        attachmentsRef.current,
        originalAttachmentsRef.current
      )
    );
    isCommittedRef.current = true;
  }, []);

  const commitAttachments = useCallback(() => {
    const currentIds = new Set(
      attachmentsRef.current.map((attachment) => attachment.id)
    );
    deleteRecipeAttachmentFiles(
      originalAttachmentsRef.current.filter(
        (attachment) => !currentIds.has(attachment.id)
      )
    );
    isCommittedRef.current = true;
  }, []);

  return {
    attachments,
    isReady: !recipeId || initializedRecipeIdRef.current === recipeId,
    isPicking,
    error,
    addAttachments,
    removeAttachment,
    discardAttachments,
    commitAttachments,
  };
}

function getStagedAttachments(
  attachments: readonly RecipeAttachment[],
  originalAttachments: readonly RecipeAttachment[]
) {
  const originalIds = new Set(
    originalAttachments.map((attachment) => attachment.id)
  );
  return attachments.filter((attachment) => !originalIds.has(attachment.id));
}

function normalizeOrder(attachments: readonly RecipeAttachment[]) {
  return attachments.map((attachment, sortOrder) => ({
    ...attachment,
    sortOrder,
  }));
}
