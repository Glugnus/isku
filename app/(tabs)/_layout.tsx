import Badge from "@/src/components/ui/badge";
import { TextLogo } from "@/src/components/ui/text-logo";
import { usePendingFriendRequestsCount } from "@/src/features/friends/hooks/use-pending-friend-requests-count";
import { colors } from "@/src/lib/colors";
import { router, Tabs } from "expo-router";
import { Backpack, Menu, Trophy, User, Zap } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

const APP_TABS = [
  { name: "index", labelKey: "navigation.new", Icon: Zap },
  {
    name: "matches",
    labelKey: "navigation.matches",
    Icon: Trophy,
  },
  {
    name: "gear",
    labelKey: "navigation.gear",
    Icon: Backpack,
  },
  { name: "profile", labelKey: "navigation.profile", Icon: User },
] as const;

const headerTitle = () => <TextLogo width={200} height={38} />;
const settingsIcon = () => (
  <Pressable
    onPress={() => {
      router.push("/settings");
    }}
    className="mr-4"
    hitSlop={12}
  >
    <Menu size={24} color={colors.white} />
  </Pressable>
);

export default function TabsLayout() {
  const { t } = useTranslation();
  const pendingFriendsCount = usePendingFriendRequestsCount();

  return (
    <Tabs
      screenOptions={{
        headerTitle,
        headerTitleAlign: "center",
        headerStyle: {
          backgroundColor: colors.background,
          shadowColor: "transparent",
          elevation: 0,
        },
        headerTintColor: colors.white,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.surface,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      {APP_TABS.map(({ name, labelKey, Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            tabBarLabel: t(labelKey),
            tabBarIcon: ({ color, size }) => (
              <View className="relative">
                <Icon color={color} size={size} />
                {name === "profile" && (
                  <Badge
                    count={pendingFriendsCount}
                    className="absolute -top-1.5 -right-2.5"
                  />
                )}
              </View>
            ),
            headerRight: settingsIcon,
          }}
        />
      ))}
    </Tabs>
  );
}
