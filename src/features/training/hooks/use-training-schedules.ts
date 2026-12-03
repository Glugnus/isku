import {
  createTrainingSchedule,
  deleteTrainingSchedule,
  getTrainingSchedules,
  updateTrainingScheduleActive,
} from "@/src/features/training/api/training-api";
import type {
  DayOfWeek,
  TrainingScheduleItem,
} from "@/src/features/training/components/training-schedule-sheet";
import { syncTrainingNotifications } from "@/src/features/notifications/utils/training-notifications";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const mapScheduleRow = (
  row: Awaited<ReturnType<typeof getTrainingSchedules>>[number],
): TrainingScheduleItem => ({
  id: row.id,
  dayOfWeek: row.day_of_week as DayOfWeek,
  startTime: row.start_time.slice(0, 5),
  durationMinutes: row.duration_minutes,
  isActive: row.is_active,
});

export const useTrainingSchedules = (profileId?: string) => {
  const [schedules, setSchedules] = useState<TrainingScheduleItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSchedules = useCallback(async () => {
    if (!profileId) return;

    try {
      setError(null);
      const data = await getTrainingSchedules(profileId);
      setSchedules(data.map(mapScheduleRow));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load training schedules",
      );
    }
  }, [profileId]);

  useFocusEffect(
    useCallback(() => {
      fetchSchedules();
    }, [fetchSchedules]),
  );

  const addSchedule = useCallback(
    async ({
      dayOfWeek,
      startTime,
      durationMinutes,
    }: {
      dayOfWeek: DayOfWeek;
      startTime: string;
      durationMinutes: number;
    }) => {
      if (!profileId) return;

      setIsSubmitting(true);
      setError(null);
      try {
        const created = await createTrainingSchedule({
          profileId,
          dayOfWeek,
          startTime,
          durationMinutes,
        });
        setSchedules((prev) => {
          const next = [...prev, mapScheduleRow(created)].sort(
            (a, b) =>
              a.dayOfWeek - b.dayOfWeek ||
              a.startTime.localeCompare(b.startTime),
          );
          void syncTrainingNotifications(next);
          return next;
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to add training schedule",
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [profileId],
  );

  const toggleSchedule = useCallback(async (id: string, isActive: boolean) => {
    setSchedules((prev) => {
      const next = prev.map((slot) =>
        slot.id === id ? { ...slot, isActive } : slot,
      );
      void syncTrainingNotifications(next);
      return next;
    });
    try {
      await updateTrainingScheduleActive(id, isActive);
    } catch (err) {
      setSchedules((prev) => {
        const reverted = prev.map((slot) =>
          slot.id === id ? { ...slot, isActive: !isActive } : slot,
        );
        void syncTrainingNotifications(reverted);
        return reverted;
      });
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update training schedule",
      );
    }
  }, []);

  const removeSchedule = useCallback(
    async (id: string) => {
      setSchedules((prev) => {
        const next = prev.filter((slot) => slot.id !== id);
        void syncTrainingNotifications(next);
        return next;
      });
      try {
        await deleteTrainingSchedule(id);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to delete training schedule",
        );
        await fetchSchedules();
      }
    },
    [fetchSchedules],
  );

  return {
    schedules,
    isSubmitting,
    error,
    addSchedule,
    toggleSchedule,
    removeSchedule,
  };
};
