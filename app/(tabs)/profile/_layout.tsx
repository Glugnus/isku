import Badge from "@/src/components/ui/badge";
import { usePendingFriendRequestsCount } from "@/src/features/friends/hooks/use-pending-friend-requests-count";
import { ProfileStatsProvider } from "@/src/features/profile/providers/profile-stats-provider";
import { colors } from "@/src/lib/colors";
import { TopTabs } from "expo-router/js-top-tabs";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

const PROFILE_TABS = [
  { name: "index", titleKey: "tabs.overview" },
  { name: "statistics", titleKey: "tabs.statistics" },
  { name: "friends", titleKey: "tabs.friends" },
] as const;

export default function ProfileLayout() {
  const { t } = useTranslation("profile");
  const pendingFriendsCount = usePendingFriendRequestsCount();

  return (
    <View className="flex-1 bg-background">
      <ProfileStatsProvider>
        <TopTabs
          screenOptions={{
            tabBarStyle: { backgroundColor: colors.background },
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.muted,
            tabBarIndicatorStyle: { backgroundColor: colors.primary },
            tabBarLabelStyle: { fontWeight: "bold" as const },
          }}
        >
          {PROFILE_TABS.map((tab) => (
            <TopTabs.Screen
              key={tab.name}
              name={tab.name}
              options={{
                title: t(tab.titleKey),
                ...(tab.name === "friends" && {
                  tabBarLabel: ({ color }) => (
                    <View className="flex-row items-center gap-1.5">
                      <Text
                        style={{ color }}
                        className="font-bold text-sm uppercase"
                      >
                        {t(tab.titleKey)}
                      </Text>
                      <Badge count={pendingFriendsCount} />
                    </View>
                  ),
                }),
              }}
            />
          ))}
        </TopTabs>
      </ProfileStatsProvider>
    </View>
  );
}
