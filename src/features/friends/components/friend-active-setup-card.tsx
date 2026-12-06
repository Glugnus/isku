import { FriendActiveSetup } from "@/src/features/friends/types/friends-types";
import ProfileStatCard from "@/src/features/profile/components/profile-stat-card";
import ProfileStatRow from "@/src/features/profile/components/profile-stat-row";
import { colors } from "@/src/lib/colors";
import { Backpack } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";

interface FriendActiveSetupCardProps {
  activeSetup: FriendActiveSetup | null;
}

export default function FriendActiveSetupCard({
  activeSetup,
}: FriendActiveSetupCardProps) {
  const { t } = useTranslation("profile");

  return (
    <ProfileStatCard
      title={t("friends.detail.activeSetup.title")}
      icon={<Backpack size={22} color={colors.primary} />}
    >
      {activeSetup ? (
        <>
          <ProfileStatRow
            label={t("friends.detail.activeSetup.racket")}
            value={activeSetup.name}
          />
          <ProfileStatRow
            label={t("friends.detail.activeSetup.blade")}
            value={activeSetup.blade ?? "—"}
          />
          <ProfileStatRow
            label={t("friends.detail.activeSetup.forehand")}
            value={activeSetup.forehand ?? "—"}
          />
          <ProfileStatRow
            label={t("friends.detail.activeSetup.backhand")}
            value={activeSetup.backhand ?? "—"}
            isLast
          />
        </>
      ) : (
        <Text className="text-muted text-xs text-center py-2">
          {t("friends.detail.activeSetup.empty")}
        </Text>
      )}
    </ProfileStatCard>
  );
}
