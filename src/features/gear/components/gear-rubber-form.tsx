import Button from "@/src/components/ui/button";
import ControlledInput from "@/src/components/utils/controlled-input";
import { useRubberForm } from "@/src/features/gear/hooks/use-rubber-form";
import {
  RubberFormValues,
  THICKNESS_SHORTCUTS,
} from "@/src/features/gear/schemas/gear-schema";
import { colors } from "@/src/lib/colors";
import { ArrowLeft, Copy } from "lucide-react-native";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";

const RUBBER_TYPES = [
  { labelKey: "rubberForm.type.options.inverted", value: "inverted" },
  { labelKey: "rubberForm.type.options.hybrid", value: "hybrid" },
  { labelKey: "rubberForm.type.options.short_pips", value: "short_pips" },
  { labelKey: "rubberForm.type.options.long_pips", value: "long_pips" },
  { labelKey: "rubberForm.type.options.anti", value: "anti" },
] as const;

const RUBBER_COLORS = [
  {
    labelKey: "rubberForm.color.options.black",
    value: "black",
    dotClass: "bg-zinc-900 border-zinc-600",
  },
  {
    labelKey: "rubberForm.color.options.red",
    value: "red",
    dotClass: "bg-red border-red",
  },
  {
    labelKey: "rubberForm.color.options.blue",
    value: "blue",
    dotClass: "bg-blue-500 border-blue-500",
  },
  {
    labelKey: "rubberForm.color.options.green",
    value: "green",
    dotClass: "bg-green-500 border-green-500",
  },
] as const;

const RUBBER_AGE_PRESETS = [
  { labelKey: "rubberForm.age.options.new", value: "new" },
  { labelKey: "rubberForm.age.options.1m", value: "1m" },
  { labelKey: "rubberForm.age.options.3m", value: "3m" },
  { labelKey: "rubberForm.age.options.6m+", value: "6m+" },
] as const;

interface GearRubberFormProps {
  side: "forehand" | "backhand";
  initialValues?: Partial<RubberFormValues>;
  forehandDraft?: RubberFormValues;
  isCreatingSetup?: boolean;
  onBack?: () => void;
  onSubmit: (values: RubberFormValues) => void | Promise<void>;
  onReplace?: (values: RubberFormValues) => void | Promise<void>;
}

export default function GearRubberForm({
  side,
  initialValues,
  forehandDraft,
  isCreatingSetup = false,
  onBack,
  onSubmit,
  onReplace,
}: GearRubberFormProps) {
  const { t } = useTranslation("gear");
  const {
    control,
    isSubmitting,
    thickness,
    setThickness,
    copyFromForehand,
    onSubmit: handleFormSubmit,
    onReplace: handleFormReplace,
  } = useRubberForm({
    side,
    initialValues,
    onSubmit,
    onReplace,
  });

  const submitTitle = isCreatingSetup
    ? side === "forehand"
      ? t("rubberForm.actions.nextStep")
      : t("rubberForm.actions.createSetup")
    : t("rubberForm.actions.update");

  return (
    <View>
      {/* Barre de progression 2/3 ou 3/3 (Mode Création complète) */}
      {isCreatingSetup && (
        <View className="mb-3">
          <View className="flex-row items-center justify-between mb-1.5">
            <View className="flex-row items-center gap-2">
              {onBack && (
                <Pressable
                  hitSlop={8}
                  onPress={onBack}
                  className="p-1 rounded-full bg-white/10 active:opacity-75"
                >
                  <ArrowLeft size={14} color={colors.white} />
                </Pressable>
              )}
              <Text className="text-[10px] font-bold uppercase tracking-wider text-primary">
                {side === "forehand"
                  ? t("rubberForm.stepTitle.forehand")
                  : t("rubberForm.stepTitle.backhand")}
              </Text>
            </View>
          </View>
          <View className="flex-row gap-1.5">
            <View className="flex-1 h-1 rounded-full bg-primary" />
            <View className="flex-1 h-1 rounded-full bg-primary" />
            <View
              className={`flex-1 h-1 rounded-full ${
                side === "backhand" ? "bg-primary" : "bg-background/60"
              }`}
            />
          </View>
        </View>
      )}

      {/* Raccourci malin en mode Revers : Copier le Coup Droit */}
      {side === "backhand" && forehandDraft && (
        <Pressable
          onPress={() => copyFromForehand(forehandDraft)}
          className="flex-row items-center justify-center gap-2 py-2 px-3 mb-3 rounded-xl bg-background/50 border border-white/10 active:opacity-75"
        >
          <Copy size={13} color={colors.primary} />
          <Text className="text-xs font-bold text-primary">
            {t("rubberForm.copyForehand", {
              name: forehandDraft.name,
              thickness: forehandDraft.thickness,
            })}
          </Text>
        </Pressable>
      )}

      {/* 1. Modèle de plaque */}
      <ControlledInput
        control={control}
        name="name"
        label={t("rubberForm.model.label")}
        placeholder={t("rubberForm.model.placeholder")}
        size="sm"
      />

      {/* 2. Type de revêtement */}
      <Text className="text-[10px] text-muted font-bold uppercase mt-3 mb-1.5">
        {t("rubberForm.type.label")}
      </Text>
      <Controller
        control={control}
        name="rubberType"
        render={({ field: { value, onChange } }) => (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-3"
          >
            {RUBBER_TYPES.map((rt) => {
              const isSelected = value === rt.value;
              return (
                <Pressable
                  key={rt.value}
                  onPress={() => onChange(rt.value)}
                  className={`px-3 py-1.5 rounded-xl border mr-1.5 ${
                    isSelected
                      ? "bg-primary border-primary"
                      : "bg-background/50 border-white/10"
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      isSelected ? "text-background" : "text-neutral"
                    }`}
                  >
                    {t(rt.labelKey)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      />

      {/* 3. Couleur du revêtement */}
      <Text className="text-[10px] text-muted font-bold uppercase mb-1.5">
        {t("rubberForm.color.label")}
      </Text>
      <Controller
        control={control}
        name="color"
        render={({ field: { value, onChange } }) => (
          <View className="flex-row gap-2 mb-3">
            {RUBBER_COLORS.map((col) => {
              const isSelected = value === col.value;
              return (
                <Pressable
                  key={col.value}
                  onPress={() => onChange(col.value)}
                  className={`flex-1 flex-row items-center justify-center gap-1.5 py-2 rounded-xl border ${
                    isSelected
                      ? "bg-white/15 border-primary"
                      : "bg-background/50 border-white/10"
                  }`}
                >
                  <View
                    className={`size-2.5 rounded-full border ${col.dotClass}`}
                  />
                  <Text
                    className={`text-xs font-bold ${
                      isSelected ? "text-white" : "text-neutral"
                    }`}
                  >
                    {t(col.labelKey)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      />

      {/* 4. Épaisseur de mousse (décimal ou raccourci OX / Max) */}
      <View className="flex-row items-end gap-2 mb-3">
        <View className="flex-1">
          <ControlledInput
            control={control}
            name="thickness"
            label={t("rubberForm.thickness.label")}
            placeholder={t("rubberForm.thickness.placeholder")}
            keyboardType="decimal-pad"
            size="sm"
          />
        </View>

        <View className="flex-row gap-1.5 pb-0.5">
          {THICKNESS_SHORTCUTS.map((shortcut) => {
            const isSelected =
              thickness?.trim().toLowerCase() === shortcut.toLowerCase();
            return (
              <Pressable
                key={shortcut}
                onPress={() => setThickness(shortcut)}
                className={`px-3 py-3 rounded-xl items-center border ${
                  isSelected
                    ? side === "forehand"
                      ? "bg-secondary border-secondary"
                      : "bg-red border-red"
                    : "bg-background/50 border-white/10"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    isSelected ? "text-white" : "text-neutral"
                  }`}
                >
                  {shortcut}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 4. Collé depuis quand ? */}
      <Text className="text-[10px] text-muted font-bold uppercase mb-1.5">
        {t("rubberForm.age.label")}
      </Text>
      <Controller
        control={control}
        name="agePreset"
        render={({ field: { value, onChange } }) => (
          <View className="flex-row gap-2 mb-5">
            {RUBBER_AGE_PRESETS.map((preset) => {
              const isSelected = value === preset.value;
              return (
                <Pressable
                  key={preset.value}
                  onPress={() => onChange(preset.value)}
                  className={`flex-1 py-2 rounded-xl items-center border ${
                    isSelected
                      ? "bg-primary border-primary"
                      : "bg-background/50 border-white/10"
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      isSelected ? "text-background" : "text-white"
                    }`}
                  >
                    {t(preset.labelKey)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      />

      <View className="gap-2">
        <Button
          title={submitTitle}
          onPress={handleFormSubmit}
          isLoading={isSubmitting}
          disabled={isSubmitting}
          variant="primary"
          size="sm"
        />

        {!isCreatingSetup && handleFormReplace && (
          <Button
            title={t("rubberForm.actions.replace")}
            onPress={handleFormReplace}
            disabled={isSubmitting}
            variant="surface"
            size="sm"
          />
        )}
      </View>
    </View>
  );
}
