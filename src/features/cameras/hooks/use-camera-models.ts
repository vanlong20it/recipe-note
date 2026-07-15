import { listCameraModels } from '@/src/features/cameras/data/camera-repository';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

export function useCameraModels() {
  const db = useSQLiteContext();
  const [cameraModels, setCameraModels] = useState<
    Awaited<ReturnType<typeof listCameraModels>>
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let isActive = true;

    void listCameraModels(db)
      .then((models) => {
        if (isActive) setCameraModels(models);
      })
      .catch(() => {
        if (isActive) setError('Could not load camera models.');
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [db]);

  return { cameraModels, isLoading, error };
}
