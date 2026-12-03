import { supabase } from "@/src/lib/supabase";

export const getTrainingSessions = async (profileId: string) => {
  const { data, error } = await supabase
    .from("training_sessions")
    .select("id, duration_seconds, gear_setup_id, schedule_id, played_at")
    .eq("profile_id", profileId)
    .order("played_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
};

export const createTrainingSession = async ({
  profileId,
  gearSetupId,
  durationSeconds,
  scheduleId = null,
  playedAt,
  notes = null,
}: {
  profileId: string;
  gearSetupId: string | null;
  durationSeconds: number;
  scheduleId?: string | null;
  playedAt?: string;
  notes?: string | null;
}) => {
  const { data, error } = await supabase
    .from("training_sessions")
    .insert({
      profile_id: profileId,
      gear_setup_id: gearSetupId,
      schedule_id: scheduleId,
      duration_seconds: durationSeconds,
      ...(playedAt ? { played_at: playedAt } : {}),
      notes,
    })
    .select("id, duration_seconds, gear_setup_id, schedule_id, played_at")
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const getTrainingSchedules = async (profileId: string) => {
  const { data, error } = await supabase
    .from("training_schedules")
    .select("id, day_of_week, start_time, duration_minutes, is_active")
    .eq("profile_id", profileId)
    .order("day_of_week", { ascending: true })
    .order("start_time", { ascending: true });

  if (error) throw new Error(error.message);
  return data;
};

export const createTrainingSchedule = async ({
  profileId,
  dayOfWeek,
  startTime,
  durationMinutes,
}: {
  profileId: string;
  dayOfWeek: number;
  startTime: string;
  durationMinutes: number;
}) => {
  const { data, error } = await supabase
    .from("training_schedules")
    .insert({
      profile_id: profileId,
      day_of_week: dayOfWeek,
      start_time: startTime,
      duration_minutes: durationMinutes,
      is_active: true,
    })
    .select("id, day_of_week, start_time, duration_minutes, is_active")
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const updateTrainingScheduleActive = async (
  scheduleId: string,
  isActive: boolean,
) => {
  const { error } = await supabase
    .from("training_schedules")
    .update({ is_active: isActive })
    .eq("id", scheduleId);

  if (error) throw new Error(error.message);
};

export const deleteTrainingSchedule = async (scheduleId: string) => {
  const { error } = await supabase
    .from("training_schedules")
    .delete()
    .eq("id", scheduleId);

  if (error) throw new Error(error.message);
};
