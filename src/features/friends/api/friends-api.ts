import {
  FriendActiveSetup,
  FriendHeadToHead,
  FriendProfile,
  FriendProfileDetails,
  FriendshipItem,
} from "@/src/features/friends/types/friends-types";
import { calculateMatchScore } from "@/src/features/match/utils/score-calculator";
import { getProfileMatchData } from "@/src/features/profile/api/profile-api";
import { calculateProfileQuickstats } from "@/src/features/profile/utils/quick-stats-calculator";
import { supabase } from "@/src/lib/supabase";

export const getFriendships = async (
  userId: string
): Promise<FriendshipItem[]> => {
  const { data: rows, error } = await supabase
    .from("friendships")
    .select("id, created_at, requester_id, addressee_id, status")
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  if (!rows || rows.length === 0) return [];

  const otherIds = Array.from(
    new Set(
      rows.map((row) =>
        row.requester_id === userId ? row.addressee_id : row.requester_id
      )
    )
  );

  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("id, username, avatar_url, stories_shared")
    .in("id", otherIds);

  if (profilesError) throw new Error(profilesError.message);

  const profileById = new Map<string, FriendProfile>(
    (profiles ?? []).map((p) => [p.id, p])
  );

  return rows.reduce<FriendshipItem[]>((acc, row) => {
    const isOutgoing = row.requester_id === userId;
    const otherId = isOutgoing ? row.addressee_id : row.requester_id;
    const friend = profileById.get(otherId);
    if (!friend) return acc;

    acc.push({
      friendshipId: row.id,
      status: row.status,
      direction: isOutgoing ? "outgoing" : "incoming",
      createdAt: row.created_at,
      friend,
    });
    return acc;
  }, []);
};

export const searchPlayersByUsername = async (
  query: string,
  currentUserId: string
): Promise<FriendProfile[]> => {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, avatar_url, stories_shared")
    .neq("id", currentUserId)
    .ilike("username", `%${trimmed}%`)
    .order("username", { ascending: true })
    .limit(15);

  if (error) throw new Error(error.message);
  return data ?? [];
};

export const sendFriendRequest = async (
  requesterId: string,
  addresseeId: string
): Promise<void> => {
  const { data: existing, error: existingError } = await supabase
    .from("friendships")
    .select("id")
    .or(
      `and(requester_id.eq.${requesterId},addressee_id.eq.${addresseeId}),and(requester_id.eq.${addresseeId},addressee_id.eq.${requesterId})`
    )
    .maybeSingle();

  if (existingError) throw new Error(existingError.message);
  if (existing) return;

  const { error } = await supabase.from("friendships").insert({
    requester_id: requesterId,
    addressee_id: addresseeId,
    status: "pending",
  });

  if (error) throw new Error(error.message);
};

export const acceptFriendRequest = async (
  friendshipId: string
): Promise<void> => {
  const { error } = await supabase
    .from("friendships")
    .update({ status: "accepted", updated_at: new Date().toISOString() })
    .eq("id", friendshipId);

  if (error) throw new Error(error.message);
};

export const deleteFriendship = async (friendshipId: string): Promise<void> => {
  const { error } = await supabase
    .from("friendships")
    .delete()
    .eq("id", friendshipId);

  if (error) throw new Error(error.message);
};

export const getIncomingFriendRequestsCount = async (
  userId: string
): Promise<number> => {
  const { count, error } = await supabase
    .from("friendships")
    .select("id", { count: "exact", head: true })
    .eq("addressee_id", userId)
    .eq("status", "pending");

  if (error) throw new Error(error.message);
  return count ?? 0;
};

const formatComponentLabel = (
  name: string | null | undefined,
  thickness: string | null | undefined
): string | null => {
  if (!name?.trim()) return null;
  return thickness?.trim() ? `${name.trim()} (${thickness.trim()})` : name.trim();
};

export const getFriendProfileDetails = async (
  friendId: string,
  currentUserId: string
): Promise<FriendProfileDetails> => {
  const [profileRes, friendMatchesData, myParticipationsRes, activeSetupRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, username, avatar_url, stories_shared")
        .eq("id", friendId)
        .single(),
      getProfileMatchData(friendId),
      supabase
        .from("match_participants")
        .select("match_id, team")
        .eq("profile_id", currentUserId)
        .is("hidden_at", null),
      supabase
        .from("gear_setups")
        .select("id, name, gear_components(slot, name, thickness, unmounted_at)")
        .eq("profile_id", friendId)
        .eq("status", "active")
        .limit(1)
        .maybeSingle(),
    ]);

  if (profileRes.error || !profileRes.data) {
    throw new Error(profileRes.error?.message ?? "Profil introuvable.");
  }
  if (myParticipationsRes.error) {
    throw new Error(myParticipationsRes.error.message);
  }
  if (activeSetupRes.error) {
    throw new Error(activeSetupRes.error.message);
  }

  const { quickStats } = calculateProfileQuickstats(friendMatchesData);

  // Calcul du face-à-face (matchs terminés joués l'un contre l'autre)
  const myTeamByMatchId = new Map<string, number>(
    (myParticipationsRes.data ?? []).map((p) => [p.match_id, p.team])
  );

  let myWins = 0;
  let friendWins = 0;

  for (const entry of friendMatchesData) {
    if (entry.matches?.status !== "completed") continue;
    const myTeam = myTeamByMatchId.get(entry.match_id);
    if (myTeam == null || myTeam === entry.team) continue;

    const sets = entry.matches.match_sets ?? [];
    const { p1SetsWon, p2SetsWon } = calculateMatchScore(sets);
    const friendSets = entry.team === 1 ? p1SetsWon : p2SetsWon;
    const mySets = myTeam === 1 ? p1SetsWon : p2SetsWon;

    if (mySets > friendSets) myWins += 1;
    else if (friendSets > mySets) friendWins += 1;
  }

  const headToHead: FriendHeadToHead = {
    myWins,
    friendWins,
    totalMatches: myWins + friendWins,
  };

  let activeSetup: FriendActiveSetup | null = null;
  if (activeSetupRes.data) {
    const mountedComponents = (activeSetupRes.data.gear_components ?? []).filter(
      (c) => c.unmounted_at === null
    );
    const blade = mountedComponents.find((c) => c.slot === "blade");
    const forehand = mountedComponents.find((c) => c.slot === "forehand");
    const backhand = mountedComponents.find((c) => c.slot === "backhand");

    activeSetup = {
      id: activeSetupRes.data.id,
      name: activeSetupRes.data.name,
      blade: formatComponentLabel(blade?.name, null),
      forehand: formatComponentLabel(forehand?.name, forehand?.thickness),
      backhand: formatComponentLabel(backhand?.name, backhand?.thickness),
    };
  }

  return {
    profile: profileRes.data,
    quickStats: {
      matchesPlayed: quickStats.matchesPlayed,
      wins: quickStats.wins,
      losses: quickStats.losses,
      winRate: quickStats.winRate,
      setsPlayed: quickStats.setsPlayed,
      setsWon: quickStats.setsWon,
      totalMatchDurationSeconds: quickStats.totalMatchDurationSeconds,
    },
    headToHead,
    activeSetup,
  };
};
