import BottomSheet from "@/src/components/ui/bottom-sheet";
import Button from "@/src/components/ui/button";
import { colors } from "@/src/lib/colors";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

const DURATION_PRESETS = [
  { label: "30m", minutes: 30 },
  { label: "1h", minutes: 60 },
  { label: "1h30", minutes: 90 },
  { label: "2h", minutes: 120 },
] as const;

export type TrainingSetupOption = {
  id: string;
  name: string;
};

interface AddTrainingSessionSheetProps {
  visible: boolean;
  onClose: () => void;
  setups: TrainingSetupOption[];
  defaultSetupId: string | null;
  isSubmitting?: boolean;
  onSubmit: (payload: {
    durationMinutes: number;
    setupId: string | null;
  }) => void;
}

export default function AddTrainingSessionSheet({
  visible,
  onClose,
  setups,
  defaultSetupId,
  isSubmitting = false,
  onSubmit,
}: AddTrainingSessionSheetProps) {
  const { t } = useTranslation("profile");
  const [durationText, setDurationText] = useState("120");
  const [selectedSetupId, setSelectedSetupId] = useState<string | null>(
    defaultSetupId,
  );

  useEffect(() => {
    if (visible) {
      setDurationText("120");
      setSelectedSetupId(defaultSetupId);
    }
  }, [visible, defaultSetupId]);

  const parsedMinutes = parseInt(durationText, 10);
  const isValidDuration = !isNaN(parsedMinutes) && parsedMinutes > 0;

  const handleSubmit = () => {
    if (!isValidDuration || isSubmitting) return;
    onSubmit({
      durationMinutes: parsedMinutes,
      setupId: selectedSetupId,
    });
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t("quickStats.training.sheet.title")}
      subtitle={t("quickStats.training.sheet.subtitle")}
    >
      <View className="gap-5 pb-2">
        <View>
          <Text className="text-xs font-oswald uppercase tracking-wider text-muted mb-2.5">
            {t("quickStats.training.sheet.durationLabel")}
          </Text>

          <View className="flex-row gap-2 mb-3">
            {DURATION_PRESETS.map(({ label, minutes }) => {
              const isSelected = parsedMinutes === minutes;
              return (
                <Pressable
                  key={minutes}
                  onPress={() => setDurationText(String(minutes))}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${
                    isSelected
                      ? "bg-primary border-primary"
                      : "bg-background border-muted/20"
                  }`}
                >
                  <Text
                    className={`font-oswald text-base uppercase ${
                      isSelected ? "text-background" : "text-white"
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            value={durationText}
            onChangeText={(text) => setDurationText(text.replace(/[^0-9]/g, ""))}
            keyboardType="number-pad"
            placeholder={t(
              "quickStats.training.sheet.customDurationPlaceholder",
            )}
            placeholderTextColor={colors.muted}
            className="bg-background border border-muted/20 rounded-xl px-4 py-3 text-white text-base"
          />
        </View>

        {setups.length > 0 && (
          <View>
            <Text className="text-xs font-oswald uppercase tracking-wider text-muted mb-2.5">
              {t("quickStats.training.sheet.setupLabel")}
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {setups.map((setup) => {
                const isSelected = selectedSetupId === setup.id;
                return (
                  <Pressable
                    key={setup.id}
                    onPress={() => setSelectedSetupId(setup.id)}
                    className={`px-4 py-2 rounded-full border ${
                      isSelected
                        ? "bg-primary border-primary"
                        : "bg-background border-muted/20"
                    }`}
                  >
                    <Text
                      className={`text-sm font-oswald uppercase ${
                        isSelected ? "text-background" : "text-muted"
                      }`}
                    >
                      {setup.name}
                    </Text>
                  </Pressable>
                );
              })}

              <Pressable
                onPress={() => setSelectedSetupId(null)}
                className={`px-4 py-2 rounded-full border ${
                  selectedSetupId === null
                    ? "bg-primary border-primary"
                    : "bg-background border-muted/20"
                }`}
              >
                <Text
                  className={`text-sm font-oswald uppercase ${
                    selectedSetupId === null ? "text-background" : "text-muted"
                  }`}
                >
                  {t("quickStats.training.sheet.noSetup")}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        )}

        <Button
          title={t("quickStats.training.sheet.submit")}
          size="lg"
          disabled={!isValidDuration}
          isLoading={isSubmitting}
          onPress={handleSubmit}
        />
      </View>
    </BottomSheet>
  );
}
