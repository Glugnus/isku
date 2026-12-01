import {
  getGearSetups,
  incrementGearPlayTime,
} from "@/src/features/gear/api/gear-api";
import {
  createTrainingSession,
  getTrainingSchedules,
  getTrainingSessions,
} from "@/src/features/training/api/training-api";
import type { TrainingSetupOption } from "@/src/features/training/components/add-training-session-sheet";
import type { PendingTrainingOccurrence } from "@/src/features/training/components/pending-training-banner";
import { getPendingTrainingOccurrences } from "@/src/features/training/utils/pending-occurrences";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";

type TrainingSessionItem = Awaited<ReturnType<typeof getTrainingSessions>>[number];
type TrainingScheduleRow = Awaited<
  ReturnType<typeof getTrainingSchedules>
>[number];

const DISMISSED_STORAGE_KEY = "isku_dismissed_training_occurrences";

export const useTrainingSessions = (profileId?: string) => {
  const [sessions, setSessions] = useState<TrainingSessionItem[]>([]);
  const [schedules, setSchedules] = useState<TrainingScheduleRow[]>([]);
  const [dismissedKeys, setDismissedKeys] = useState<Set<string>>(new Set());
  const [setups, setSetups] = useState<TrainingSetupOption[]>([]);
  const [activeSetupId, setActiveSetupId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!profileId) return;

    try {
      setError(null);
      const [sessionsData, setupsData, schedulesData, dismissedRaw] =
        await Promise.all([
          getTrainingSessions(profileId),
          getGearSetups(profileId),
          getTrainingSchedules(profileId),
          AsyncStorage.getItem(DISMISSED_STORAGE_KEY),
        ]);

      setSessions(sessionsData);
      setSchedules(schedulesData);

      if (dismissedRaw) {
        try {
          const parsed = JSON.parse(dismissedRaw);
          if (Array.isArray(parsed)) setDismissedKeys(new Set(parsed));
        } catch {
          // ignore malformed cache
        }
      }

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

  const pendingOccurrences = useMemo(
    () =>
      getPendingTrainingOccurrences({
        schedules,
        sessions,
        dismissedKeys,
      }),
    [schedules, sessions, dismissedKeys],
  );

  const addSession = useCallback(
    async ({
      durationMinutes,
      setupId,
      scheduleId = null,
      playedAt,
    }: {
      durationMinutes: number;
      setupId: string | null;
      scheduleId?: string | null;
      playedAt?: string;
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
          scheduleId,
          playedAt,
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

  const confirmPendingOccurrence = useCallback(
    async (occurrence: PendingTrainingOccurrence) => {
      await addSession({
        durationMinutes: occurrence.durationMinutes,
        setupId: activeSetupId,
        scheduleId: occurrence.scheduleId,
        playedAt: occurrence.playedAtIso,
      });
    },
    [addSession, activeSetupId],
  );

  const dismissPendingOccurrence = useCallback(
    async (occurrence: PendingTrainingOccurrence) => {
      setDismissedKeys((prev) => {
        const next = new Set(prev);
        next.add(occurrence.key);
        const trimmed = Array.from(next).slice(-50);
        AsyncStorage.setItem(
          DISMISSED_STORAGE_KEY,
          JSON.stringify(trimmed),
        ).catch(() => {});
        return next;
      });
    },
    [],
  );

  return {
    totalTrainingSeconds,
    pendingOccurrences,
    setups,
    activeSetupId,
    isSubmitting,
    error,
    addSession,
    confirmPendingOccurrence,
    dismissPendingOccurrence,
  };
};
