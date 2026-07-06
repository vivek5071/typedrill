import { useCallback, useEffect, useState } from "react";
import {
  loadProgress,
  makeInitialProgress,
  saveProgress,
  type StoredProgress,
} from "../persistence/db";

export function useLessonProgress(lessonId: string) {
  const [progress, setProgress] = useState<StoredProgress>(() =>
    makeInitialProgress(lessonId),
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    void loadProgress(lessonId).then((stored) => {
      if (active) {
        setProgress(stored);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [lessonId]);

  const updateProgress = useCallback(async (next: StoredProgress) => {
    setProgress(next);
    await saveProgress(next);
  }, []);

  return {
    progress,
    loading,
    updateProgress,
  };
}
