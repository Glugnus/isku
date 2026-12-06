import ProfileStatCard from "@/src/features/profile/components/profile-stat-card";
import ProfileStatRow from "@/src/features/profile/components/profile-stat-row";
import { formatMatchDuration } from "@/src/features/profile/utils/duration-formatter";
import { colors } from "@/src/lib/colors";
import { Target } from "lucide-react-native";
import { useTranslation } from "react-i18next";

interface ProfileGlobalStatsCardProps {
  matchesPlayed: number;
  losses: number;
  setsPlayed: number;
  setsWon: number;
  totalMatchDurationSeconds?: number | null;
}

export default function ProfileGlobalStatsCard({
  matchesPlayed,
  losses,
  setsPlayed,
  setsWon,
  totalMatchDurationSeconds,
}: ProfileGlobalStatsCardProps) {
  const { t } = useTranslation("profile");

  const rows = [
    {
      id: "total",
      label: t("quickStats.global.completedMatches"),
      value: matchesPlayed.toString(),
    },
    {
      id: "losses",
      label: t("quickStats.global.lostMatches"),
      value: losses.toString(),
    },
    {
      id: "sets",
      label: t("quickStats.global.setsPlayed"),
      value: setsPlayed.toString(),
    },
    {
      id: "setsWon",
      label: t("quickStats.global.setsWon"),
      value: setsWon.toString(),
    },
    {
      id: "totalMatchTime",
      label: t("quickStats.global.totalMatchTime"),
      value: formatMatchDuration(totalMatchDurationSeconds),
    },
  ];

  return (
    <ProfileStatCard
      title={t("quickStats.global.title")}
      icon={<Target size={24} color={colors.primary} />}
    >
      {rows.map(({ id, label, value }, index) => (
        <ProfileStatRow
          key={id}
          label={label}
          value={value}
          isLast={index === rows.length - 1}
        />
      ))}
    </ProfileStatCard>
  );
}
