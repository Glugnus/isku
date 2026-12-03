import ScreenLoader from "@/src/components/ui/screen-loader";
import ProfileStatCard from "@/src/features/profile/components/profile-stat-card";
import ProfileStatRow from "@/src/features/profile/components/profile-stat-row";
import SetupFilterBar from "@/src/features/profile/components/setup-filter-bar";
import { useProfileStatsContext } from "@/src/features/profile/hooks/use-profile-stats-context";
import {
  formatMatchDuration,
  formatSetDuration,
} from "@/src/features/profile/utils/duration-formatter";
import { colors } from "@/src/lib/colors";
import {
  AlertTriangle,
  CheckCircle,
  ChevronsUp,
  Clock,
  Flame,
  RotateCcw,
  Shield,
  Target,
  Timer,
  TrendingDown,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export default function ProfileStats() {
  const { t } = useTranslation("profile");
  const {
    serveStats,
    performanceStats,
    availableSetups,
    selectedSetupId,
    setSelectedSetupId,
    isFetching,
    error,
  } = useProfileStatsContext();
  const SERVICE_STATS = [
    {
      id: "serve",
      icon: <Target color={colors.secondary} size={18} />,
      label: t("stats.service.ownServe"),
      subValue: `${serveStats?.pointsWonOnServe} / ${serveStats.pointsPlayedOnServe}`,
      value: `${serveStats?.servePointsWonRate}%`,
    },
    {
      id: "return",
      icon: <Shield color={colors.primary} size={18} />,
      label: t("stats.service.return"),
      subValue: `${serveStats?.pointsWonOnReturn} / ${serveStats?.pointsPlayedOnReturn}`,
      value: `${serveStats?.returnPointsWonRate}%`,
    },
  ];

  const STATS = [
    {
      id: "winners",
      icon: <CheckCircle color={colors.secondary} size={18} />,
      label: t("stats.performance.winners"),
      subValue: `${performanceStats?.winners} / ${performanceStats.pointsPlayed}`,
      value: `${performanceStats?.winnersRate}%`,
    },
    {
      id: "ufe",
      icon: <AlertTriangle color={colors.red} size={18} />,
      label: t("stats.performance.unforcedErrors"),
      subValue: `${performanceStats?.ufe} / ${performanceStats.pointsPlayed}`,
      value: `${performanceStats?.ufeRate}%`,
    },
    {
      id: "lead",
      icon: <ChevronsUp color={colors.primary} size={18} />,
      label: t("stats.performance.maxLead"),
      value: performanceStats?.maxLead,
    },
    {
      id: "streak",
      icon: <Flame color={colors.primary} size={18} />,
      label: t("stats.performance.longestStreak"),
      value: performanceStats?.longestStreak,
    },
    {
      id: "deficit",
      icon: <RotateCcw color={colors.secondary} size={18} />,
      label: t("stats.performance.maxDeficit"),
      value: performanceStats?.maxDeficit,
    },
    {
      id: "longestMatch",
      icon: <Clock color={colors.primary} size={18} />,
      label: t("stats.performance.longestMatch"),
      value: formatMatchDuration(performanceStats?.longestMatchSeconds),
    },
    {
      id: "avgSetDuration",
      icon: <Timer color={colors.secondary} size={18} />,
      label: t("stats.performance.avgSetDuration"),
      value: formatSetDuration(performanceStats?.avgSetDurationSeconds),
    },
    {
      id: "avgSetsPerWin",
      icon: <Trophy color={colors.secondary} size={18} />,
      label: t("stats.performance.avgSetsPerWin"),
      value: performanceStats?.avgSetsPerWin?.toString() ?? "-",
    },
    {
      id: "avgSetsPerLoss",
      icon: <TrendingDown color={colors.red} size={18} />,
      label: t("stats.performance.avgSetsPerLoss"),
      value: performanceStats?.avgSetsPerLoss?.toString() ?? "-",
    },
  ];
  return (
    <View>
      {isFetching ? (
        <ScreenLoader />
      ) : (
        <>
          <SetupFilterBar
            setups={availableSetups}
            selectedSetupId={selectedSetupId}
            onSelectSetup={setSelectedSetupId}
          />
          <ProfileStatCard
            title={t("stats.service.title")}
            icon={<Zap size={24} color={colors.primary} />}
          >
            {SERVICE_STATS.map(
              ({ id, label, value, subValue, icon }, index) => (
                <ProfileStatRow
                  key={id}
                  label={label}
                  value={value}
                  subValue={subValue}
                  icon={icon}
                  isLast={index === SERVICE_STATS.length - 1}
                />
              ),
            )}
          </ProfileStatCard>
          <ProfileStatCard
            title={t("stats.performance.title")}
            icon={<TrendingUp size={24} color={colors.primary} />}
          >
            {STATS.map(({ id, label, value, subValue, icon }, index) => (
              <ProfileStatRow
                key={id}
                label={label}
                value={value}
                subValue={subValue}
                icon={icon}
                isLast={index === STATS.length - 1}
              />
            ))}
          </ProfileStatCard>
        </>
      )}
      {error && (
        <Text className="text-danger text-center text-xs">{error}</Text>
      )}
    </View>
  );
}
