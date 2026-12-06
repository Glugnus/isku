import { supabase } from "@/src/lib/supabase";
import { Tables, TablesInsert, TablesUpdate } from "@/src/types/database.types";

export const createMatch = async (match: TablesInsert<"matches">) => {
  const { error, data } = await supabase
    .from("matches")
    .insert(match)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data.id;
};

export const createParticipantsMatch = async (
  participants: TablesInsert<"match_participants">[],
) => {
  const { error } = await supabase
    .from("match_participants")
    .insert(participants);

  if (error) throw new Error(error.message);
};

export const createSetsMatch = async (sets: TablesInsert<"match_sets">[]) => {
  const { error, data } = await supabase
    .from("match_sets")
    .insert(sets)
    .select();
  if (error) throw new Error(error.message);
  return data;
};

export const createPointsMatch = async (
  points: TablesInsert<"match_points">[],
) => {
  const { error } = await supabase.from("match_points").insert(points);
  if (error) throw new Error(error.message);
};

export const updateMatch = async (
  matchId: string,
  match: TablesUpdate<"matches">,
) => {
  const { error } = await supabase
    .from("matches")
    .update(match)
    .eq("id", matchId);
  if (error) throw new Error(error.message);
};

export const updateParticipantsMatch = async (
  matchId: string,
  participants: (Omit<TablesUpdate<"match_participants">, "id"> &
    Pick<Tables<"match_participants">, "id">)[],
) => {
  await Promise.all(
    participants.map(async (p) => {
      const { id, ...rest } = p;
      const { error } = await supabase
        .from("match_participants")
        .update(rest)
        .eq("match_id", matchId)
        .eq("id", id);
      if (error) throw new Error(error.message);
    }),
  );
};

export const updateParticipantGear = async (
  matchId: string,
  profileId: string,
  gearSetupId: string,
) => {
  const { error } = await supabase
    .from("match_participants")
    .update({ gear_setup_id: gearSetupId })
    .eq("match_id", matchId)
    .eq("profile_id", profileId);
  if (error) throw new Error(error.message);
};

export const deleteMatch = async (matchId: string) => {
  const { error } = await supabase.from("matches").delete().eq("id", matchId);
  if (error) throw new Error(error.message);
};

export const getAllMatches = async (profileId: string) => {
  const { data: participations, error: partError } = await supabase
    .from("match_participants")
    .select("match_id")
    .eq("profile_id", profileId);

  if (partError) throw new Error(partError.message);

  const matchIds = Array.from(
    new Set((participations ?? []).map((p) => p.match_id))
  );

  const filter =
    matchIds.length > 0
      ? `created_by.eq.${profileId},id.in.(${matchIds.join(",")})`
      : `created_by.eq.${profileId}`;

  const { data, error } = await supabase
    .from("matches")
    .select(
      `
      id, 
      mode, 
      status,
      format,
      match_sets(
        score_team_1,
        score_team_2
      ),
      match_participants(
        *,
        profiles(
          username
        )
      )`,
    )
    .or(filter)
    .order("scheduled_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data;
};

export const getMatch = async (matchId: string) => {
  const { data, error } = await supabase
    .from("matches")
    .select(
      `
      *,
      match_participants(
        *, 
        profiles(
          username
        )
      )`,
    )
    .eq("id", matchId)
    .single();
  if (error) throw new Error(error.message);
  return data;
};

export const getMatchDetails = async (matchId: string) => {
  const { data, error } = await supabase
    .from("matches")
    .select(
      `
      *,
      match_participants(
        *,
        profiles(
          username
        ),
        gear_setups(
          name,
          gear_components(
            slot,
            name,
            unmounted_at
          )
        )
      ),
      match_sets(
        *,
        match_points(
          *
        )
      )`,
    )
    .eq("id", matchId)
    .single();
  if (error) throw new Error(error.message);
  return data;
};
