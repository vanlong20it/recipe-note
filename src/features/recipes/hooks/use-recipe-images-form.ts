import {
  deleteRecipeImageFiles,
  pickRecipeImages,
} from '@/src/features/recipes/images/recipe-image-files';
import type { RecipeImage } from '@/src/features/recipes/recipe-types';
import { useCallback, useEffect, useRef, useState } from 'react';

export function useRecipeImagesForm(
  recipeId: string | undefined,
  existingImages: readonly RecipeImage[] | undefined
) {
  const [images, setImages] = useState<RecipeImage[]>([]);
  const [isPicking, setIsPicking] = useState(false);
  const [error, setError] = useState<string>();
  const imagesRef = useRef<RecipeImage[]>([]);
  const originalImagesRef = useRef<readonly RecipeImage[]>([]);
  const initializedRecipeIdRef = useRef<string | undefined>(undefined);
  const isCommittedRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    if (
      !recipeId ||
      !existingImages ||
      initializedRecipeIdRef.current === recipeId
    ) {
      return;
    }

    initializedRecipeIdRef.current = recipeId;
    originalImagesRef.current = existingImages;
    imagesRef.current = [...existingImages];
    setImages([...existingImages]);
  }, [existingImages, recipeId]);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      if (isCommittedRef.current) return;

      deleteRecipeImageFiles(
        getStagedImages(imagesRef.current, originalImagesRef.current)
      );
    };
  }, []);

  const addImages = useCallback(async () => {
    setError(undefined);
    setIsPicking(true);

    try {
      const pickedImages = await pickRecipeImages();
      if (!isMountedRef.current) {
        deleteRecipeImageFiles(pickedImages);
        return;
      }

      setImages((currentImages) =>
        normalizeOrder([...currentImages, ...pickedImages])
      );
    } catch (pickError) {
      if (isMountedRef.current) {
        setError(
          pickError instanceof Error
            ? pickError.message
            : 'Could not add these photos.'
        );
      }
    } finally {
      if (isMountedRef.current) setIsPicking(false);
    }
  }, []);

  const removeImage = useCallback((imageId: string) => {
    const image = imagesRef.current.find((item) => item.id === imageId);
    if (!image) return;

    if (!originalImagesRef.current.some((item) => item.id === imageId)) {
      deleteRecipeImageFiles([image]);
    }

    setImages((currentImages) =>
      normalizeOrder(currentImages.filter((item) => item.id !== imageId))
    );
  }, []);

  const discardImages = useCallback(() => {
    deleteRecipeImageFiles(
      getStagedImages(imagesRef.current, originalImagesRef.current)
    );
    isCommittedRef.current = true;
  }, []);

  const commitImages = useCallback(() => {
    const currentIds = new Set(imagesRef.current.map((image) => image.id));
    deleteRecipeImageFiles(
      originalImagesRef.current.filter((image) => !currentIds.has(image.id))
    );
    isCommittedRef.current = true;
  }, []);

  return {
    images,
    isReady: !recipeId || initializedRecipeIdRef.current === recipeId,
    isPicking,
    error,
    addImages,
    removeImage,
    discardImages,
    commitImages,
  };
}

function getStagedImages(
  images: readonly RecipeImage[],
  originalImages: readonly RecipeImage[]
) {
  const originalIds = new Set(originalImages.map((image) => image.id));
  return images.filter((image) => !originalIds.has(image.id));
}

function normalizeOrder(images: readonly RecipeImage[]) {
  return images.map((image, sortOrder) => ({ ...image, sortOrder }));
}
