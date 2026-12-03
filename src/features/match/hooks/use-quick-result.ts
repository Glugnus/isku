import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import {
  getActiveGearSetupId,
  incrementGearPlayTime,
} from "@/src/features/gear/api/gear-api";
import {
  cancelMatchNotifications,
  scheduleShareMatchNotification,
} from "@/src/features/notifications/utils/match-notifications";
import {
  createSetsMatch,
  updateMatch,
  updateParticipantGear,
} from "@/src/features/match/api/matches-api";
import { SPORTS_RULES } from "@/src/features/match/constants/sports-rules";
import { useFetchMatch } from "@/src/features/match/hooks/use-fetch-match";
import { PlayerKey } from "@/src/features/match/types/match.types";
import { calculateQuickResult } from "@/src/features/match/utils/quick-result-calculator";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

export const useQuickResult = (matchId: string) => {
  const { t } = useTranslation("match");
  const { profile } = useAuthContext();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [durationMinutes, setDurationMinutes] = useState("");
  const [scoreSets, setScoreSets] = useState<{ p1: string; p2: string }[]>([
    { p1: "", p2: "" },
  ]);
  const {
    isFetching,
    error: fetchError,
    match,
    teams,
  } = useFetchMatch(matchId);

  const players = [
    { id: "p1" as const, name: teams?.team1Name },
    { id: "p2" as const, name: teams?.team2Name },
  ];
  const setsToWin = match?.format;

  const matchResult = useMemo(() => {
    return calculateQuickResult(
      scoreSets,
      setsToWin ?? 3,
      SPORTS_RULES.table_tennis,
    );
  }, [scoreSets, setsToWin]);

  const handleScoreChange = (
    index: number,
    playerKey: PlayerKey,
    value: string,
  ) => {
    setScoreSets((prev) => {
      const updated = prev.map((set, i) =>
        i === index ? { ...set, [playerKey]: value } : set,
      );

      const result = calculateQuickResult(
        updated,
        setsToWin ?? 3,
        SPORTS_RULES.table_tennis,
      );
      const lastSet = result.setDetails[updated.length - 1];

      if (lastSet?.isCompleted && !result.isMatchOver) {
        return [...updated, { p1: "", p2: "" }];
      }
      return updated;
    });
  };

  const handleUndo = () => {
    if (scoreSets.length > 1) {
      setScoreSets((prev) => {
        const updated = matchResult.isMatchOver
          ? [...prev]
          : prev.slice(0, prev.length - 1);
        updated[updated.length - 1] = { p1: "", p2: "" };
        return updated;
      });
    }
  };

  const handleSaveMatchResult = async () => {
    if (matchResult.isMatchOver) {
      setIsSaving(true);
      setSaveError(null);
      try {
        await createSetsMatch(
          scoreSets.map((set, index) => ({
            match_id: matchId.toString(),
            score_team_1: parseInt(set.p1, 10),
            score_team_2: parseInt(set.p2, 10),
            set_number: index + 1,
          })),
        );
        const parsedMinutes = parseInt(durationMinutes, 10);
        const durationSeconds =
          !Number.isNaN(parsedMinutes) && parsedMinutes > 0
            ? parsedMinutes * 60
            : 0;

        if (profile?.id) {
          const activeGearSetupId = await getActiveGearSetupId(profile.id);
          if (activeGearSetupId) {
            await updateParticipantGear(
              matchId.toString(),
              profile.id,
              activeGearSetupId,
            );
            if (durationSeconds > 0) {
              await incrementGearPlayTime(activeGearSetupId, durationSeconds);
            }
          }
        }
        await updateMatch(matchId.toString(), {
          status: "completed",
          duration_seconds: durationSeconds > 0 ? durationSeconds : null,
        });
        void cancelMatchNotifications(matchId.toString());
        void scheduleShareMatchNotification({
          matchId: matchId.toString(),
          opponentName: players.find((p) => p.id === "p2")?.name,
        });
        router.back();
      } catch (err) {
        setSaveError(t("errors.saveSets"));
        console.log(err);
      } finally {
        setIsSaving(false);
      }
    }
  };

  return {
    scoreSets,
    handleScoreChange,
    matchResult,
    isFetching,
    isSaving,
    saveError,
    fetchError,
    players,
    handleUndo,
    handleSaveMatchResult,
    durationMinutes,
    setDurationMinutes,
  };
};
