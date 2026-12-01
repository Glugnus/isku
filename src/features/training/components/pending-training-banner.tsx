import { formatMatchDuration } from "@/src/features/profile/utils/duration-formatter";
import { DayOfWeek } from "@/src/features/training/components/training-schedule-sheet";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

export type PendingTrainingOccurrence = {
  key: string; // `${scheduleId}_${YYYY-MM-DD}`
  scheduleId: string;
  dayOfWeek: DayOfWeek;
  durationMinutes: number;
  playedAtIso: string;
};

interface PendingTrainingBannerProps {
  occurrences: PendingTrainingOccurrence[];
  isSubmitting?: boolean;
  onConfirm: (occurrence: PendingTrainingOccurrence) => void;
  onDismiss: (occurrence: PendingTrainingOccurrence) => void;
}

export default function PendingTrainingBanner({
  occurrences,
  isSubmitting = false,
  onConfirm,
  onDismiss,
}: PendingTrainingBannerProps) {
  const { t } = useTranslation(["profile", "settings"]);

  if (occurrences.length === 0) return null;

  const current = occurrences[0];
  const dayLabel = t(`settings:training.daysFull.${current.dayOfWeek}`);
  const durationLabel = formatMatchDuration(current.durationMinutes * 60);

  return (
    <View className="mt-3 pt-3 border-t border-muted/10 flex-row items-center justify-between gap-2">
      <Text className="text-xs text-muted flex-1" numberOfLines={2}>
        {t("profile:quickStats.training.pending.prompt", {
          day: dayLabel.toLowerCase(),
          duration: durationLabel,
        })}
      </Text>

      <View className="flex-row items-center gap-1.5">
        <Pressable
          disabled={isSubmitting}
          onPress={() => onDismiss(current)}
          className="px-3 py-1.5 rounded-full bg-background border border-muted/20 active:opacity-75"
        >
          <Text className="text-muted font-oswald text-xs uppercase">
            {t("profile:quickStats.training.pending.dismiss")}
          </Text>
        </Pressable>

        <Pressable
          disabled={isSubmitting}
          onPress={() => onConfirm(current)}
          className="px-3 py-1.5 rounded-full bg-primary active:opacity-75"
        >
          <Text className="text-background font-oswald text-xs uppercase">
            {t("profile:quickStats.training.pending.confirm")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
