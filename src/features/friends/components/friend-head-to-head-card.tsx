import { FriendHeadToHead } from "@/src/features/friends/types/friends-types";
import ProfileStatCard from "@/src/features/profile/components/profile-stat-card";
import { colors } from "@/src/lib/colors";
import { Swords } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

interface FriendHeadToHeadCardProps {
  headToHead: FriendHeadToHead;
  friendUsername: string;
}

export default function FriendHeadToHeadCard({
  headToHead,
  friendUsername,
}: FriendHeadToHeadCardProps) {
  const { t } = useTranslation("profile");
  const myRatio =
    headToHead.totalMatches > 0
      ? (headToHead.myWins / headToHead.totalMatches) * 100
      : 50;

  return (
    <ProfileStatCard
      title={t("friends.detail.headToHead.title")}
      icon={<Swords size={22} color={colors.primary} />}
    >
      {headToHead.totalMatches > 0 ? (
        <>
          <View className="flex-row items-center justify-between mb-2">
            <View className="items-start">
              <Text className="text-muted text-xs uppercase">
                {t("friends.detail.headToHead.you")}
              </Text>
              <Text className="text-3xl font-oswald text-primary">
                {headToHead.myWins}
              </Text>
            </View>
            <Text className="text-muted text-xs uppercase tracking-widest">
              {t("friends.detail.headToHead.matchesCount", {
                count: headToHead.totalMatches,
              })}
            </Text>
            <View className="items-end">
              <Text className="text-muted text-xs uppercase">
                @{friendUsername}
              </Text>
              <Text className="text-3xl font-oswald text-white">
                {headToHead.friendWins}
              </Text>
            </View>
          </View>
          <View className="h-2 w-full rounded-full bg-white/10 overflow-hidden flex-row">
            <View
              className="h-full bg-primary"
              style={{ width: `${myRatio}%` }}
            />
          </View>
        </>
      ) : (
        <Text className="text-muted text-xs text-center py-2">
          {t("friends.detail.headToHead.empty")}
        </Text>
      )}
    </ProfileStatCard>
  );
}
