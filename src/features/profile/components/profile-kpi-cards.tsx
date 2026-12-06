import { colors } from "@/src/lib/colors";
import { Activity, Share2, Trophy } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

interface ProfileKpiCardsProps {
  wins: number;
  winRate: number;
  storiesShared: number;
}

export default function ProfileKpiCards({
  wins,
  winRate,
  storiesShared,
}: ProfileKpiCardsProps) {
  const { t } = useTranslation("profile");

  const items = [
    {
      id: "wins",
      Icon: Trophy,
      value: wins.toString(),
      label: t("quickStats.cards.wins"),
    },
    {
      id: "winRate",
      Icon: Activity,
      value: `${winRate}%`,
      label: t("quickStats.cards.winRate"),
    },
    {
      id: "stories",
      Icon: Share2,
      value: storiesShared.toString(),
      label: t("quickStats.cards.stories"),
    },
  ];

  return (
    <View className="flex-row w-full justify-between mb-4 gap-4">
      {items.map(({ id, Icon, value, label }) => (
        <View
          key={id}
          className="flex-1 bg-surface p-3 rounded-2xl border border-muted/20 items-center justify-center"
        >
          <Icon color={colors.primary} size={24} />
          <Text className="text-2xl font-oswald text-white">{value}</Text>
          <Text
            className="text-muted text-xs uppercase mt-1 text-center"
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}
