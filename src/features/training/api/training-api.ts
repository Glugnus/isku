import { supabase } from "@/src/lib/supabase";

export const getTrainingSessions = async (profileId: string) => {
  const { data, error } = await supabase
    .from("training_sessions")
    .select("id, duration_seconds, gear_setup_id, played_at")
    .eq("profile_id", profileId)
    .order("played_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
};

export const createTrainingSession = async ({
  profileId,
  gearSetupId,
  durationSeconds,
  notes = null,
}: {
  profileId: string;
  gearSetupId: string | null;
  durationSeconds: number;
  notes?: string | null;
}) => {
  const { data, error } = await supabase
    .from("training_sessions")
    .insert({
      profile_id: profileId,
      gear_setup_id: gearSetupId,
      duration_seconds: durationSeconds,
      notes,
    })
    .select("id, duration_seconds, gear_setup_id, played_at")
    .single();

  if (error) throw new Error(error.message);
  return data;
};
