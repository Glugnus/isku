import BottomSheet from "@/src/components/ui/bottom-sheet";
import Button from "@/src/components/ui/button";
import { colors } from "@/src/lib/colors";
import { Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Switch, Text, TextInput, View } from "react-native";

const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;
export type DayOfWeek = (typeof DAYS)[number];
const TIME_PRESETS = ["18:00", "18:30", "19:00", "19:30", "20:00"] as const;
const DURATION_PRESETS = [
  { label: "1h", minutes: 60 },
  { label: "1h30", minutes: 90 },
  { label: "2h", minutes: 120 },
  { label: "2h30", minutes: 150 },
] as const;

export type TrainingScheduleItem = {
  id: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // "HH:MM"
  durationMinutes: number;
  isActive: boolean;
};

interface TrainingScheduleSheetProps {
  visible: boolean;
  onClose: () => void;
  schedules: TrainingScheduleItem[];
  isSubmitting?: boolean;
  onAdd: (payload: {
    dayOfWeek: DayOfWeek;
    startTime: string;
    durationMinutes: number;
  }) => void;
  onToggleActive: (id: string, isActive: boolean) => void;
  onDelete: (id: string) => void;
}

const formatDurationShort = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h${String(m).padStart(2, "0")}`;
};

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export default function TrainingScheduleSheet({
  visible,
  onClose,
  schedules,
  isSubmitting = false,
  onAdd,
  onToggleActive,
  onDelete,
}: TrainingScheduleSheetProps) {
  const { t } = useTranslation("settings");
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>(2);
  const [startTime, setStartTime] = useState<string>("19:00");
  const [durationMinutes, setDurationMinutes] = useState<number>(120);

  const isValidTime = TIME_REGEX.test(startTime.trim());

  const handleAdd = () => {
    if (!isValidTime || isSubmitting) return;
    onAdd({
      dayOfWeek,
      startTime: startTime.trim(),
      durationMinutes,
    });
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t("training.sheet.title")}
      subtitle={t("training.sheet.subtitle")}
    >
      <View className="gap-5 pb-2">
        <View>
          <Text className="text-xs font-oswald uppercase tracking-wider text-muted mb-2.5">
            {t("training.sheet.mySlots")}
          </Text>

          {schedules.length === 0 ? (
            <View className="bg-background rounded-xl border border-muted/20 p-4">
              <Text className="text-muted text-sm text-center">
                {t("training.sheet.empty")}
              </Text>
            </View>
          ) : (
            <View className="gap-2">
              {schedules.map((slot) => (
                <View
                  key={slot.id}
                  className="flex-row items-center justify-between bg-background rounded-xl border border-muted/20 px-4 py-3"
                >
                  <View className="flex-1">
                    <Text
                      className={`font-oswald text-base uppercase ${
                        slot.isActive ? "text-white" : "text-muted"
                      }`}
                    >
                      {t(`training.daysFull.${slot.dayOfWeek}`)}
                    </Text>
                    <Text className="text-xs text-muted">
                      {slot.startTime.slice(0, 5)} •{" "}
                      {formatDurationShort(slot.durationMinutes)}
                    </Text>
                  </View>

                  <View className="flex-row items-center gap-3">
                    <Switch
                      value={slot.isActive}
                      onValueChange={(value) => onToggleActive(slot.id, value)}
                      trackColor={{
                        false: colors.muted,
                        true: colors.primary,
                      }}
                      thumbColor="#FFFFFF"
                    />
                    <Pressable
                      hitSlop={8}
                      onPress={() => onDelete(slot.id)}
                      className="p-1.5 rounded-lg bg-danger/10 active:opacity-75"
                    >
                      <Trash2 size={16} color={colors.danger} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View className="border-t border-white/10 pt-4 gap-4">
          <Text className="text-xs font-oswald uppercase tracking-wider text-white">
            {t("training.sheet.addTitle")}
          </Text>

          <View>
            <Text className="text-xs text-muted uppercase mb-2">
              {t("training.sheet.dayLabel")}
            </Text>
            <View className="flex-row gap-1.5">
              {DAYS.map((day) => {
                const isSelected = dayOfWeek === day;
                return (
                  <Pressable
                    key={day}
                    onPress={() => setDayOfWeek(day)}
                    className={`flex-1 py-2 rounded-xl border items-center ${
                      isSelected
                        ? "bg-primary border-primary"
                        : "bg-background border-muted/20"
                    }`}
                  >
                    <Text
                      className={`font-oswald text-xs uppercase ${
                        isSelected ? "text-background" : "text-muted"
                      }`}
                    >
                      {t(`training.daysShort.${day}`)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View>
            <Text className="text-xs text-muted uppercase mb-2">
              {t("training.sheet.startTimeLabel")}
            </Text>
            <View className="flex-row gap-1.5 mb-2">
              {TIME_PRESETS.map((preset) => {
                const isSelected = startTime === preset;
                return (
                  <Pressable
                    key={preset}
                    onPress={() => setStartTime(preset)}
                    className={`flex-1 py-2 rounded-xl border items-center ${
                      isSelected
                        ? "bg-primary border-primary"
                        : "bg-background border-muted/20"
                    }`}
                  >
                    <Text
                      className={`font-oswald text-xs ${
                        isSelected ? "text-background" : "text-white"
                      }`}
                    >
                      {preset}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <TextInput
              value={startTime}
              onChangeText={setStartTime}
              placeholder="19:00"
              placeholderTextColor={colors.muted}
              maxLength={5}
              className="bg-background border border-muted/20 rounded-xl px-4 py-2.5 text-white text-sm"
            />
          </View>

          <View>
            <Text className="text-xs text-muted uppercase mb-2">
              {t("training.sheet.durationLabel")}
            </Text>
            <View className="flex-row gap-2">
              {DURATION_PRESETS.map(({ label, minutes }) => {
                const isSelected = durationMinutes === minutes;
                return (
                  <Pressable
                    key={minutes}
                    onPress={() => setDurationMinutes(minutes)}
                    className={`flex-1 py-2 rounded-xl border items-center ${
                      isSelected
                        ? "bg-primary border-primary"
                        : "bg-background border-muted/20"
                    }`}
                  >
                    <Text
                      className={`font-oswald text-sm uppercase ${
                        isSelected ? "text-background" : "text-white"
                      }`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Button
            title={t("training.sheet.addButton")}
            size="lg"
            disabled={!isValidTime}
            isLoading={isSubmitting}
            onPress={handleAdd}
          />
        </View>
      </View>
    </BottomSheet>
  );
}
