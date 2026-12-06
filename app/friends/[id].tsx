import ConfirmModal from "@/src/components/ui/confirm-modal";
import ScreenLayout from "@/src/components/ui/screen-layout";
import ScreenLoader from "@/src/components/ui/screen-loader";
import FriendActiveSetupCard from "@/src/features/friends/components/friend-active-setup-card";
import FriendHeadToHeadCard from "@/src/features/friends/components/friend-head-to-head-card";
import FriendProfileHeader from "@/src/features/friends/components/friend-profile-header";
import { useFriendProfile } from "@/src/features/friends/hooks/use-friend-profile";
import ProfileGlobalStatsCard from "@/src/features/profile/components/profile-global-stats-card";
import ProfileKpiCards from "@/src/features/profile/components/profile-kpi-cards";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export default function FriendProfileScreen() {
  const { t } = useTranslation("profile");
  const { id, friendshipId, username } = useLocalSearchParams<{
    id: string;
    friendshipId?: string;
    username?: string;
  }>();
  const [isRemoveModalOpen, setIsRemoveModalOpen] = useState(false);
  const { details, isLoading, isRemoving, error, removeFriend } =
    useFriendProfile(id);

  if (isLoading) {
    return (
      <ScreenLayout edges={["left", "right", "bottom"]}>
        <ScreenLoader />
      </ScreenLayout>
    );
  }

  if (!details) {
    return (
      <ScreenLayout edges={["left", "right", "bottom"]}>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-danger text-sm text-center">
            {error ?? t("friends.detail.loadError")}
          </Text>
        </View>
      </ScreenLayout>
    );
  }

  const { profile, quickStats, headToHead, activeSetup } = details;
  const displayUsername = profile.username || username || "";

  const handleStartMatch = () => {
    router.push({
      pathname: "/(tabs)",
      params: {
        opponentId: profile.id,
        opponentUsername: displayUsername,
      },
    });
  };

  const handleConfirmRemove = async () => {
    const ok = await removeFriend(friendshipId);
    if (ok) {
      setIsRemoveModalOpen(false);
      router.back();
    }
  };

  return (
    <ScreenLayout scrollable edges={["left", "right", "bottom"]}>
      <FriendProfileHeader
        username={displayUsername}
        avatarUrl={profile.avatar_url}
        canRemove={Boolean(friendshipId)}
        onStartMatch={handleStartMatch}
        onRemove={() => setIsRemoveModalOpen(true)}
      />

      {error && (
        <Text className="text-danger text-xs text-center mb-4">{error}</Text>
      )}

      <ProfileKpiCards
        wins={quickStats.wins}
        winRate={quickStats.winRate}
        storiesShared={profile.stories_shared ?? 0}
      />

      <FriendHeadToHeadCard
        headToHead={headToHead}
        friendUsername={displayUsername}
      />

      <FriendActiveSetupCard activeSetup={activeSetup} />

      <ProfileGlobalStatsCard
        matchesPlayed={quickStats.matchesPlayed}
        losses={quickStats.losses}
        setsPlayed={quickStats.setsPlayed}
        setsWon={quickStats.setsWon}
        totalMatchDurationSeconds={quickStats.totalMatchDurationSeconds}
      />

      <ConfirmModal
        visible={isRemoveModalOpen}
        title={t("friends.detail.removeModal.title")}
        message={t("friends.detail.removeModal.message", {
          username: displayUsername,
        })}
        confirmText={t("friends.detail.removeModal.confirm")}
        isLoading={isRemoving}
        error={error}
        onClose={() => setIsRemoveModalOpen(false)}
        onConfirm={handleConfirmRemove}
      />
    </ScreenLayout>
  );
}
