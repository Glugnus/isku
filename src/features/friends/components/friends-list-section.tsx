import SectionTitle from "@/src/components/ui/section-title";
import FriendRow from "@/src/features/friends/components/friend-row";
import { FriendshipItem } from "@/src/features/friends/types/friends-types";
import { colors } from "@/src/lib/colors";
import { router } from "expo-router";
import { ChevronRight, Users } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

interface FriendsListSectionProps {
  friends: FriendshipItem[];
}

export default function FriendsListSection({
  friends,
}: FriendsListSectionProps) {
  const { t } = useTranslation("profile");

  return (
    <View className="mb-6">
      <SectionTitle
        title={t("friends.sections.myFriends", { count: friends.length })}
      />
      {friends.length > 0 ? (
        <View className="gap-2.5">
          {friends.map((item) => (
            <FriendRow
              key={item.friendshipId}
              player={item.friend}
              onPress={() =>
                router.push({
                  pathname: "/friends/[id]",
                  params: {
                    id: item.friend.id,
                    friendshipId: item.friendshipId,
                    username: item.friend.username,
                  },
                })
              }
              right={<ChevronRight size={18} color={colors.muted} />}
            />
          ))}
        </View>
      ) : (
        <View className="bg-surface/60 border border-white/5 rounded-2xl p-6 items-center">
          <Users size={28} color={colors.muted} />
          <Text className="text-white font-semibold text-sm mt-3">
            {t("friends.empty.noFriendsTitle")}
          </Text>
          <Text className="text-muted text-xs text-center mt-1">
            {t("friends.empty.noFriendsDescription")}
          </Text>
        </View>
      )}
    </View>
  );
}
