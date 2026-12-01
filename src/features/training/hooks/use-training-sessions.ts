import {
  getGearSetups,
  incrementGearPlayTime,
} from "@/src/features/gear/api/gear-api";
import {
  createTrainingSession,
  getTrainingSessions,
} from "@/src/features/training/api/training-api";
import type { TrainingSetupOption } from "@/src/features/training/components/add-training-session-sheet";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";

type TrainingSessionItem = Awaited<ReturnType<typeof getTrainingSessions>>[number];

export const useTrainingSessions = (profileId?: string) => {
  const [sessions, setSessions] = useState<TrainingSessionItem[]>([]);
  const [setups, setSetups] = useState<TrainingSetupOption[]>([]);
  const [activeSetupId, setActiveSetupId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!profileId) return;

    try {
      setError(null);
      const [sessionsData, setupsData] = await Promise.all([
        getTrainingSessions(profileId),
        getGearSetups(profileId),
      ]);

      setSessions(sessionsData);

      const usableSetups = setupsData
        .filter((s) => s.status !== "archived")
        .map((s) => ({ id: s.id, name: s.name }));
      setSetups(usableSetups);

      const active = setupsData.find((s) => s.status === "active");
      setActiveSetupId(active?.id ?? usableSetups[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load training");
    }
  }, [profileId]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const totalTrainingSeconds = useMemo(
    () => sessions.reduce((acc, session) => acc + session.duration_seconds, 0),
    [sessions],
  );

  const addSession = useCallback(
    async ({
      durationMinutes,
      setupId,
    }: {
      durationMinutes: number;
      setupId: string | null;
    }): Promise<boolean> => {
      if (!profileId) return false;

      const durationSeconds = durationMinutes * 60;
      setIsSubmitting(true);
      setError(null);

      try {
        const created = await createTrainingSession({
          profileId,
          gearSetupId: setupId,
          durationSeconds,
        });

        if (setupId) {
          await incrementGearPlayTime(setupId, durationSeconds);
        }

        setSessions((prev) => [created, ...prev]);
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to save training session",
        );
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [profileId],
  );

  return {
    totalTrainingSeconds,
    setups,
    activeSetupId,
    isSubmitting,
    error,
    addSession,
  };
};
