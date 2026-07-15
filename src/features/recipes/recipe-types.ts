import type { CreateRecipeValues } from '@/src/features/recipes/recipe-schema';

export type RecipeSummary = {
  id: string;
  name: string;
  description: string;
  cameraName: string;
  pictureControl: string | null;
  whiteBalance: string | null;
  wbAmberBlue: number;
  wbGreenMagenta: number;
  exposureCompensationFrom: number;
  exposureCompensationTo: number;
  previewImageUri: string | null;
  updatedAt: number;
};

export type RecipeImage = {
  id: string;
  uri: string;
  thumbnailUri: string;
  width: number;
  height: number;
  sortOrder: number;
  createdAt: number;
};

export type RecipeAttachment = {
  id: string;
  name: string;
  uri: string;
  mimeType: string | null;
  size: number | null;
  sortOrder: number;
  createdAt: number;
};

export type RecipeDetail = RecipeSummary & {
  cameraModelId: string;
  collectionIds: string[];
  settingsSchemaVersion: number;
  settings: CreateRecipeValues['settings'];
  images: RecipeImage[];
  attachments: RecipeAttachment[];
  createdAt: number;
};
