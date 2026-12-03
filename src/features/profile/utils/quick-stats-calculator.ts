import { calculateMatchScore } from "@/src/features/match/utils/score-calculator";
import { ProfileMatchData } from "@/src/features/profile/types/profiles-types";

export const calculateProfileQuickstats = (matchesData: ProfileMatchData) => {
  if (!matchesData || matchesData.length === 0)
    return {
      quickStats: {
        matchesPlayed: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        pending: 0,
        setsPlayed: 0,
        setsWon: 0,
        setsWinRate: 0,
        totalMatchDurationSeconds: 0,
        avgMatchDurationSeconds: null as number | null,
      },
    };

  const completedMatches = matchesData.filter(
    (match) => match.matches?.status === "completed",
  );

  const matchesPlayed = completedMatches.length;
  let wins = 0;
  let setsWon = 0;
  let setsPlayed = 0;
  let totalMatchDurationSeconds = 0;
  let timedMatchesCount = 0;

  for (const match of completedMatches) {
    const sets = match.matches?.match_sets ?? [];
    const { p1SetsWon, p2SetsWon } = calculateMatchScore(sets);
    const isTeam1 = match.team === 1;
    const profileSetsWon = isTeam1 ? p1SetsWon : p2SetsWon;
    const opponentSetsWon = isTeam1 ? p2SetsWon : p1SetsWon;

    if (profileSetsWon > opponentSetsWon) wins += 1;
    setsWon += profileSetsWon;
    setsPlayed += sets.length;

    const duration = match.matches?.duration_seconds;
    if (duration != null && duration > 0) {
      totalMatchDurationSeconds += duration;
      timedMatchesCount += 1;
    }
  }

  const avgMatchDurationSeconds =
    timedMatchesCount > 0
      ? Math.round(totalMatchDurationSeconds / timedMatchesCount)
      : null;

  return {
    quickStats: {
      matchesPlayed,
      wins,
      losses: matchesPlayed - wins,
      winRate: matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0,
      pending: matchesData.length - completedMatches.length,
      setsPlayed,
      setsWon,
      setsWinRate: setsPlayed > 0 ? Math.round((setsWon / setsPlayed) * 100) : 0,
      totalMatchDurationSeconds,
      avgMatchDurationSeconds,
    },
  };
};
