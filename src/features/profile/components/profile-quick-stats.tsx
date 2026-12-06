import ScreenLoader from "@/src/components/ui/screen-loader";
import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import ProfileGlobalStatsCard from "@/src/features/profile/components/profile-global-stats-card";
import ProfileKpiCards from "@/src/features/profile/components/profile-kpi-cards";
import ProfileStatCard from "@/src/features/profile/components/profile-stat-card";
import ProfileStatRow from "@/src/features/profile/components/profile-stat-row";
import { useProfileStatsContext } from "@/src/features/profile/hooks/use-profile-stats-context";
import { formatMatchDuration } from "@/src/features/profile/utils/duration-formatter";
import AddTrainingSessionSheet from "@/src/features/training/components/add-training-session-sheet";
import PendingTrainingBanner from "@/src/features/training/components/pending-training-banner";
import { useTrainingSessions } from "@/src/features/training/hooks/use-training-sessions";
import { colors } from "@/src/lib/colors";
import { Dumbbell } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text } from "react-native";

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

  return (
    <>
      {isFetching ? (
        <ScreenLoader />
      ) : (
        <>
          <ProfileKpiCards
            wins={quickStats?.wins ?? 0}
            winRate={quickStats?.winRate ?? 0}
            storiesShared={profile?.stories_shared ?? 0}
          />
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
          <ProfileGlobalStatsCard
            matchesPlayed={quickStats?.matchesPlayed ?? 0}
            losses={quickStats?.losses ?? 0}
            setsPlayed={quickStats?.setsPlayed ?? 0}
            setsWon={quickStats?.setsWon ?? 0}
            totalMatchDurationSeconds={quickStats?.totalMatchDurationSeconds}
          />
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
