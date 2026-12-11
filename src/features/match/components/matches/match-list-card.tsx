import ConfirmModal from "@/src/components/ui/confirm-modal";
import SwipeToDelete from "@/src/components/ui/swipe-to-delete";
import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import { deleteMatch } from "@/src/features/match/api/matches-api";
import { MatchListItem } from "@/src/features/match/hooks/use-matches-list";
import { getMatchParticipantsTeams } from "@/src/features/match/utils/match-participants-teams";
import {
  calculateMatchScore,
  getMatchWinner,
} from "@/src/features/match/utils/score-calculator";
import {
  cancelMatchNotifications,
  cancelShareMatchNotification,
} from "@/src/features/notifications/utils/match-notifications";
import { colors } from "@/src/lib/colors";
import { router } from "expo-router";
import { Play, Share2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

export default function MatchListCard({
  match,
  onDeleted,
}: {
  match: MatchListItem;
  onDeleted: () => void;
}) {
  const { t } = useTranslation("match");
  const { t: tc } = useTranslation();
  const { profile } = useAuthContext();
  const [showModal, setShowModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { teams } = getMatchParticipantsTeams(
    match.match_participants,
    profile?.id,
  );
  const { p1SetsWon, p2SetsWon } = calculateMatchScore(match.match_sets);
  const winner = getMatchWinner(p1SetsWon, p2SetsWon, match.format);
  const isProfileWinner = winner === teams.currentProfilePosition;
  const isSharedCompletedMatch =
    match.status !== "planned" &&
    match.match_participants.some(
      (p) => p.profile_id !== null && p.profile_id !== profile?.id,
    );

  const handleDelete = async () => {
    setError(null);
    try {
      setIsDeleting(true);
      await deleteMatch(match.id);
      void cancelMatchNotifications(match.id);
      void cancelShareMatchNotification(match.id);
      setShowModal(false);
      onDeleted();
    } catch (err) {
      setError(t("matches.deleteModal.error"));
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePlayPress = () => {
    if (match.mode === "quick") {
      router.push({
        pathname: "/match/[id]/quick-result",
        params: { id: match.id },
      });
    } else {
      router.push({
        pathname: "/match/[id]/toss",
        params: { id: match.id },
      });
    }
  };

  const handleEditPress = () => {
    if (match.status === "planned") {
      router.push({
        pathname: "/match/[id]/edit",
        params: { id: match.id },
      });
    } else {
      router.push({
        pathname: "/match/[id]/stats",
        params: { id: match.id },
      });
    }
  };

  return (
    <SwipeToDelete
      onDelete={() => {
        setShowModal(true);
      }}
    >
      <Pressable
        onPress={handleEditPress}
        className="flex-row p-4 justify-between items-center bg-surface rounded-2xl border border-background/20"
      >
        <View className="flex-1 mr-4">
          <Text className="text-white font-bold mb-1">
            {teams.team1Name?.toLocaleUpperCase()} vs{" "}
            {teams.team2Name?.toLocaleUpperCase()}
          </Text>
          <Text className="text-muted text-xs capitalize">
            {tc("sports.table_tennis")} • {""}
            {match.status === "planned"
              ? t("matches.status.planned")
              : t("matches.status.completed")}
          </Text>
        </View>
        <View className="flex-row items-center">
          {match.status === "planned" && (
            <Text className="text-muted text-xs mr-4 font-medium">
              {match.mode === "quick"
                ? t("matches.mode.quick")
                : t("matches.mode.umpire")}
            </Text>
          )}
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/match/[id]/stories",
                params: { id: match?.id },
              })
            }
            className="bg-background border border-background/30 p-2.5 rounded-xl items-center mr-3 justify-center active:opacity-70"
          >
            <Share2 color={colors.muted} size={18} />
          </Pressable>
          {match.status === "planned" ? (
            <Pressable
              className="bg-primary p-2.5 rounded-xl items-center justify-center active:opacity-80"
              onPress={handlePlayPress}
            >
              <Play color={colors.white} size={18} />
            </Pressable>
          ) : (
            <Text
              className={`font-oswald text-lg ${isProfileWinner ? "text-primary" : winner ? "text-secondary" : "text-white"}`}
            >
              {p1SetsWon} - {p2SetsWon}
            </Text>
          )}
        </View>
      </Pressable>
      <ConfirmModal
        visible={showModal}
        onClose={() => {
          setShowModal(false);
        }}
        onConfirm={handleDelete}
        title={t("matches.deleteModal.title")}
        message={
          isSharedCompletedMatch
            ? t("matches.deleteModal.sharedMessage")
            : t("matches.deleteModal.message")
        }
        confirmText={tc("actions.delete")}
        isLoading={isDeleting}
        error={error}
      />
    </SwipeToDelete>
  );
}
