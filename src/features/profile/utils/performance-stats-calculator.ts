import { MatchPoint } from "@/src/features/match/types/match.types";
import { calculateMatchScore } from "@/src/features/match/utils/score-calculator";
import {
  calculateLongestStreak,
  calculateMaxDeficitOvercome,
  calculateMaxLead,
} from "@/src/features/match/utils/stats-calculator";
import { ProfileMatchData } from "@/src/features/profile/types/profiles-types";

export const calculateProfilePerformanceStats = (
  matchesData: ProfileMatchData,
) => {
  if (!matchesData || matchesData.length === 0)
    return {
      serveStats: {
        pointsPlayedOnServe: 0,
        pointsPlayedOnReturn: 0,
        pointsWonOnServe: 0,
        pointsWonOnReturn: 0,
        servePointsWonRate: 0,
        returnPointsWonRate: 0,
      },
      performanceStats: {
        winners: 0,
        winnersRate: 0,
        ufe: 0,
        ufeRate: 0,
        maxLead: 0,
        longestStreak: 0,
        maxDeficit: 0,
        pointsPlayed: 0,
        longestMatchSeconds: null as number | null,
        avgSetDurationSeconds: null as number | null,
        avgSetsPerWin: null as number | null,
        avgSetsPerLoss: null as number | null,
      },
    };
  let maxLead = 0;
  let longestStreak = 0;
  let maxDeficit = 0;
  let longestMatchSeconds = 0;
  let totalTimedDurationSeconds = 0;
  let totalTimedSets = 0;
  let winMatchesCount = 0;
  let winSetsTotal = 0;
  let lossMatchesCount = 0;
  let lossSetsTotal = 0;

  const completedMatches = matchesData.filter(
    (match) => match.matches?.status === "completed",
  );

  const pointsPlayed = completedMatches.flatMap((match) =>
    (match.matches?.match_sets ?? []).flatMap((set) =>
      (set.match_points ?? []).map((point) => {
        return {
          isScoredByProfile: point.scored_by_team === match.team,
          isProfileServer: point.server_team === match.team,
          actionType: point.type,
        };
      }),
    ),
  );

  const pointsPlayedOnServe = pointsPlayed.filter(
    (point) => point.isProfileServer,
  );
  const pointsPlayedOnReturn = pointsPlayed.filter(
    (point) => !point.isProfileServer,
  );

  const pointsWonOnServe = pointsPlayedOnServe.filter(
    (point) => point.isScoredByProfile,
  ).length;
  const pointsWonOnReturn = pointsPlayedOnReturn.filter(
    (point) => point.isScoredByProfile,
  ).length;

  const winners = pointsPlayed.filter(
    (point) => point.actionType === "winner" && point.isScoredByProfile,
  ).length;
  const winnersRate =
    pointsPlayed.length > 0
      ? Math.round((winners / pointsPlayed.length) * 100)
      : 0;

  const ufe = pointsPlayed.filter(
    (point) =>
      point.actionType === "unforced_error" && !point.isScoredByProfile,
  ).length;
  const ufeRate =
    pointsPlayed.length > 0 ? Math.round((ufe / pointsPlayed.length) * 100) : 0;

  for (const match of completedMatches) {
    const sets = match.matches?.match_sets ?? [];
    const { p1SetsWon, p2SetsWon } = calculateMatchScore(sets);
    const isTeam1 = match.team === 1;
    const profileSetsWon = isTeam1 ? p1SetsWon : p2SetsWon;
    const opponentSetsWon = isTeam1 ? p2SetsWon : p1SetsWon;

    if (sets.length > 0) {
      if (profileSetsWon > opponentSetsWon) {
        winMatchesCount += 1;
        winSetsTotal += sets.length;
      } else if (opponentSetsWon > profileSetsWon) {
        lossMatchesCount += 1;
        lossSetsTotal += sets.length;
      }
    }

    const duration = match.matches?.duration_seconds;
    if (duration != null && duration > 0) {
      longestMatchSeconds = Math.max(longestMatchSeconds, duration);
      if (sets.length > 0) {
        totalTimedDurationSeconds += duration;
        totalTimedSets += sets.length;
      }
    }

    const matchPoints: MatchPoint[] = [...sets]
      .sort((a, b) => a.set_number - b.set_number)
      .flatMap((set) =>
        [...(set.match_points ?? [])]
          .sort((a, b) => a.point_number - b.point_number)
          .map((point) => ({
            setNumber: set.set_number,
            scoredBy: point.scored_by_team === match.team ? "p1" : "p2",
            server: point.server_team === match.team ? "p1" : "p2",
            actionType: point.type,
          })),
      );
    maxLead = Math.max(maxLead, calculateMaxLead(matchPoints, "p1"));
    longestStreak = Math.max(
      longestStreak,
      calculateLongestStreak(matchPoints, "p1"),
    );
    maxDeficit = Math.max(
      maxDeficit,
      calculateMaxDeficitOvercome(matchPoints, "p1"),
    );
  }

  return {
    serveStats: {
      pointsPlayedOnServe: pointsPlayedOnServe.length,
      pointsPlayedOnReturn: pointsPlayedOnReturn.length,
      pointsWonOnServe,
      pointsWonOnReturn,
      servePointsWonRate:
        pointsPlayedOnServe.length > 0
          ? Math.round((pointsWonOnServe / pointsPlayedOnServe.length) * 100)
          : 0,
      returnPointsWonRate:
        pointsPlayedOnReturn.length > 0
          ? Math.round((pointsWonOnReturn / pointsPlayedOnReturn.length) * 100)
          : 0,
    },
    performanceStats: {
      pointsPlayed: pointsPlayed.length,
      winners,
      winnersRate,
      ufe,
      ufeRate,
      maxLead,
      longestStreak,
      maxDeficit,
      longestMatchSeconds:
        longestMatchSeconds > 0 ? longestMatchSeconds : null,
      avgSetDurationSeconds:
        totalTimedSets > 0
          ? Math.round(totalTimedDurationSeconds / totalTimedSets)
          : null,
      avgSetsPerWin:
        winMatchesCount > 0
          ? Math.round((winSetsTotal / winMatchesCount) * 10) / 10
          : null,
      avgSetsPerLoss:
        lossMatchesCount > 0
          ? Math.round((lossSetsTotal / lossMatchesCount) * 10) / 10
          : null,
    },
  };
};
