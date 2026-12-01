import type { PendingTrainingOccurrence } from "@/src/features/training/components/pending-training-banner";
import type { DayOfWeek } from "@/src/features/training/components/training-schedule-sheet";

const SEASON_START_MONTH = 9; // Septembre
const SEASON_END_MONTH = 6; // Juin
const LOOKBACK_DAYS = 7;

export const isInTrainingSeason = (date: Date): boolean => {
  const month = date.getMonth() + 1;
  return month >= SEASON_START_MONTH || month <= SEASON_END_MONTH;
};

const toIsoDayOfWeek = (date: Date): DayOfWeek => {
  const jsDay = date.getDay(); // 0 = Dimanche, 1 = Lundi ... 6 = Samedi
  return (jsDay === 0 ? 7 : jsDay) as DayOfWeek;
};

export const formatLocalDateKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

type ScheduleInput = {
  id: string;
  day_of_week: number;
  start_time: string;
  duration_minutes: number;
  is_active: boolean;
};

type SessionInput = {
  schedule_id: string | null;
  played_at: string;
};

export const getPendingTrainingOccurrences = ({
  schedules,
  sessions,
  dismissedKeys,
  now = new Date(),
}: {
  schedules: ScheduleInput[];
  sessions: SessionInput[];
  dismissedKeys: Set<string>;
  now?: Date;
}): PendingTrainingOccurrence[] => {
  const activeSchedules = schedules.filter((s) => s.is_active);
  if (activeSchedules.length === 0) return [];

  const confirmedKeys = new Set<string>();
  for (const session of sessions) {
    if (!session.schedule_id) continue;
    const dateKey = formatLocalDateKey(new Date(session.played_at));
    confirmedKeys.add(`${session.schedule_id}_${dateKey}`);
  }

  const pending: PendingTrainingOccurrence[] = [];

  for (let offset = 0; offset < LOOKBACK_DAYS; offset++) {
    const candidateDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - offset,
    );

    if (!isInTrainingSeason(candidateDay)) continue;

    const candidateDow = toIsoDayOfWeek(candidateDay);
    const dateKey = formatLocalDateKey(candidateDay);

    for (const schedule of activeSchedules) {
      if (schedule.day_of_week !== candidateDow) continue;

      const [hoursStr, minutesStr] = schedule.start_time.split(":");
      const startHours = parseInt(hoursStr ?? "19", 10);
      const startMinutes = parseInt(minutesStr ?? "0", 10);

      const startDate = new Date(
        candidateDay.getFullYear(),
        candidateDay.getMonth(),
        candidateDay.getDate(),
        startHours,
        startMinutes,
        0,
        0,
      );
      const endDate = new Date(
        startDate.getTime() + schedule.duration_minutes * 60 * 1000,
      );

      if (endDate > now) continue;

      const occurrenceKey = `${schedule.id}_${dateKey}`;
      if (confirmedKeys.has(occurrenceKey) || dismissedKeys.has(occurrenceKey)) {
        continue;
      }

      pending.push({
        key: occurrenceKey,
        scheduleId: schedule.id,
        dayOfWeek: schedule.day_of_week as DayOfWeek,
        durationMinutes: schedule.duration_minutes,
        playedAtIso: startDate.toISOString(),
      });
    }
  }

  return pending;
};
