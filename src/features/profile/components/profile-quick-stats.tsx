import ScreenLoader from "@/src/components/ui/screen-loader";
import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import ProfileStatCard from "@/src/features/profile/components/profile-stat-card";
import ProfileStatRow from "@/src/features/profile/components/profile-stat-row";
import { useProfileStatsContext } from "@/src/features/profile/hooks/use-profile-stats-context";
import { formatMatchDuration } from "@/src/features/profile/utils/duration-formatter";
import AddTrainingSessionSheet from "@/src/features/training/components/add-training-session-sheet";
import PendingTrainingBanner from "@/src/features/training/components/pending-training-banner";
import { useTrainingSessions } from "@/src/features/training/hooks/use-training-sessions";
import { colors } from "@/src/lib/colors";
import {
  Activity,
  Dumbbell,
  Share2,
  Target,
  Trophy,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

export default function ProfileQuickStats() {
  const { t } = useTranslation("profile");
  const { profile } = useAuthContext();
  const { quickStats, isFetching, error } = useProfileStatsContext();
  const {
    totalTrainingSeconds,
    pendingOccurrences,
    setups,
    activeSetupId,
    isSubmitting,
    error: trainingError,
    addSession,
    confirmPendingOccurrence,
    dismissPendingOccurrence,
  } = useTrainingSessions(profile?.id);
  const [isTrainingSheetOpen, setIsTrainingSheetOpen] = useState(false);
  const QUICK_STATS = [
    {
      id: "wins",
      Icon: Trophy,
      value: quickStats?.wins.toString(),
      label: t("quickStats.cards.wins"),
    },
    {
      id: "winRate",
      Icon: Activity,
      value: `${quickStats?.winRate}%`,
      label: t("quickStats.cards.winRate"),
    },
    {
      id: "sharedStories",
      Icon: Share2,
      value: (profile?.stories_shared ?? 0).toString(),
      label: t("quickStats.cards.stories"),
    },
  ];

  const GLOBAL_STATS = [
    {
      id: "total",
      label: t("quickStats.global.completedMatches"),
      value: quickStats?.matchesPlayed.toString(),
    },
    {
      id: "losses",
      label: t("quickStats.global.lostMatches"),
      value: quickStats?.losses.toString(),
    },
    {
      id: "sets",
      label: t("quickStats.global.setsPlayed"),
      value: quickStats?.setsPlayed.toString(),
    },
    {
      id: "setsWon",
      label: t("quickStats.global.setsWon"),
      value: quickStats?.setsWon.toString(),
    },
    {
      id: "totalMatchTime",
      label: t("quickStats.global.totalMatchTime"),
      value: formatMatchDuration(quickStats?.totalMatchDurationSeconds),
    },
  ];

  return (
    <>
      {isFetching ? (
        <ScreenLoader />
      ) : (
        <>
          <View className="flex-row w-full justify-between mb-4 gap-4">
            {QUICK_STATS.map(({ id, Icon, value, label }) => (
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
          <ProfileStatCard
            title={t("quickStats.training.title")}
            icon={<Dumbbell size={24} color={colors.primary} />}
            headerAction={
              <Pressable
                onPress={() => setIsTrainingSheetOpen(true)}
                className="px-3 py-1.5 rounded-full bg-primary/15 border border-primary/40 active:opacity-75"
              >
                <Text className="text-primary font-oswald text-xs uppercase">
                  {t("quickStats.training.addButton")}
                </Text>
              </Pressable>
            }
          >
            <ProfileStatRow
              label={t("quickStats.training.totalVolume")}
              value={formatMatchDuration(totalTrainingSeconds)}
              isLast
            />
            <PendingTrainingBanner
              occurrences={pendingOccurrences}
              isSubmitting={isSubmitting}
              onConfirm={confirmPendingOccurrence}
              onDismiss={dismissPendingOccurrence}
            />
          </ProfileStatCard>
          <ProfileStatCard
            title={t("quickStats.global.title")}
            icon={<Target size={24} color={colors.primary} />}
          >
            {GLOBAL_STATS.map(({ id, label, value }, index) => (
              <ProfileStatRow
                key={id}
                label={label}
                value={value}
                isLast={index === GLOBAL_STATS.length - 1}
              />
            ))}
          </ProfileStatCard>
          <AddTrainingSessionSheet
            visible={isTrainingSheetOpen}
            onClose={() => setIsTrainingSheetOpen(false)}
            setups={setups}
            defaultSetupId={activeSetupId}
            isSubmitting={isSubmitting}
            onSubmit={async (payload) => {
              const ok = await addSession(payload);
              if (ok) setIsTrainingSheetOpen(false);
            }}
          />
        </>
      )}
      {(error || trainingError) && (
        <Text className="text-danger text-center text-xs">
          {error ?? trainingError}
        </Text>
      )}
    </>
  );
}
