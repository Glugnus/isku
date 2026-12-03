import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import SettingItem from "@/src/features/settings/components/setting-item";
import TrainingScheduleSheet from "@/src/features/training/components/training-schedule-sheet";
import { useTrainingSchedules } from "@/src/features/training/hooks/use-training-schedules";
import { colors } from "@/src/lib/colors";
import { CalendarClock } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function TrainingScheduleSettingItem() {
  const { t } = useTranslation("settings");
  const { profile } = useAuthContext();
  const [isVisible, setIsVisible] = useState(false);
  const {
    schedules,
    isSubmitting,
    addSchedule,
    toggleSchedule,
    removeSchedule,
  } = useTrainingSchedules(profile?.id);

  const activeCount = schedules.filter((s) => s.isActive).length;
  const summaryValue =
    activeCount > 0
      ? t("training.slotsCount", { count: activeCount })
      : t("training.none");

  return (
    <>
      <SettingItem
        leftIcon={<CalendarClock size={18} color={colors.primary} />}
        onPress={() => setIsVisible(true)}
        title={t("training.label")}
        value={summaryValue}
      />
      <TrainingScheduleSheet
        visible={isVisible}
        onClose={() => setIsVisible(false)}
        schedules={schedules}
        isSubmitting={isSubmitting}
        onAdd={addSchedule}
        onToggleActive={toggleSchedule}
        onDelete={removeSchedule}
      />
    </>
  );
}
