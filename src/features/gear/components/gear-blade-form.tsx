import Button from "@/src/components/ui/button";
import ControlledInput from "@/src/components/utils/controlled-input";
import { useBladeForm } from "@/src/features/gear/hooks/use-blade-form";
import {
  BladeFormValues,
  SPEED_CATEGORIES,
} from "@/src/features/gear/schemas/gear-schema";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";

const HANDLE_OPTIONS = [
  { labelKey: "bladeForm.handle.options.FL", value: "FL" },
  { labelKey: "bladeForm.handle.options.ST", value: "ST" },
  { labelKey: "bladeForm.handle.options.AN", value: "AN" },
  { labelKey: "bladeForm.handle.options.CP", value: "CP" },
] as const;

const BLADE_AGE_PRESETS = [
  { labelKey: "bladeForm.age.options.new", value: "new" },
  { labelKey: "bladeForm.age.options.under6m", value: "<6m" },
  { labelKey: "bladeForm.age.options.1y", value: "1y" },
  { labelKey: "bladeForm.age.options.over2y", value: "2y+" },
] as const;

interface GearBladeFormProps {
  initialValues?: Partial<BladeFormValues>;
  isCreatingSetup?: boolean;
  onSubmit: (values: BladeFormValues) => void | Promise<void>;
}

export default function GearBladeForm({
  initialValues,
  isCreatingSetup = false,
  onSubmit,
}: GearBladeFormProps) {
  const { t } = useTranslation("gear");
  const {
    control,
    isSubmitting,
    onSubmit: handleFormSubmit,
  } = useBladeForm({
    initialValues,
    onSubmit,
  });

  return (
    <View>
      {/* Barre de progression 1/3 (Mode Création complète) */}
      {isCreatingSetup && (
        <View className="mb-3">
          <View className="flex-row items-center justify-between mb-1.5">
            <Text className="text-[10px] font-bold uppercase tracking-wider text-primary">
              {t("bladeForm.stepTitle")}
            </Text>
          </View>
          <View className="flex-row gap-1.5">
            <View className="flex-1 h-1 rounded-full bg-primary" />
            <View className="flex-1 h-1 rounded-full bg-background/60" />
            <View className="flex-1 h-1 rounded-full bg-background/60" />
          </View>
        </View>
      )}

      {/* 1. Modèle du bois */}
      <ControlledInput
        control={control}
        name="name"
        label={t("bladeForm.model.label")}
        placeholder={t("bladeForm.model.placeholder")}
        size="sm"
      />

      {/* 2. Catégorie de vitesse (DEF à OFF+) */}
      <Text className="text-[10px] text-muted font-bold uppercase mt-3 mb-1.5">
        {t("bladeForm.speed.label")}
      </Text>
      <Controller
        control={control}
        name="speedCategory"
        render={({ field: { value, onChange } }) => (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-3"
          >
            {SPEED_CATEGORIES.map((cat) => {
              const isSelected = value === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => onChange(cat)}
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
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      />

      {/* 3. Type de manche */}
      <Text className="text-[10px] text-muted font-bold uppercase mb-1.5">
        {t("bladeForm.handle.label")}
      </Text>
      <Controller
        control={control}
        name="handleType"
        render={({ field: { value, onChange } }) => (
          <View className="flex-row gap-1.5 mb-3">
            {HANDLE_OPTIONS.map((h) => {
              const isSelected = value === h.value;
              return (
                <Pressable
                  key={h.value}
                  onPress={() => onChange(h.value)}
                  className={`flex-1 py-2 px-1 rounded-xl items-center border ${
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
                    {h.value}
                  </Text>
                  <Text
                    className={`text-[10px] font-medium ${
                      isSelected ? "text-background/80" : "text-muted"
                    }`}
                    numberOfLines={1}
                  >
                    {t(h.labelKey)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      />

      {/* 4. Ancienneté du bois */}
      <Text className="text-[10px] text-muted font-bold uppercase mb-1.5">
        {t("bladeForm.age.label")}
      </Text>
      <Controller
        control={control}
        name="agePreset"
        render={({ field: { value, onChange } }) => (
          <View className="flex-row gap-2 mb-3">
            {BLADE_AGE_PRESETS.map((age) => {
              const isSelected = value === age.value;
              return (
                <Pressable
                  key={age.value}
                  onPress={() => onChange(age.value)}
                  className={`flex-1 py-2 rounded-xl items-center border ${
                    isSelected
                      ? "bg-secondary border-secondary"
                      : "bg-background/50 border-white/10"
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      isSelected ? "text-white" : "text-neutral"
                    }`}
                  >
                    {t(age.labelKey)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      />

      {/* 5. Poids total */}
      <View className="mb-4">
        <ControlledInput
          control={control}
          name="weightGrams"
          label={t("bladeForm.weight.label")}
          placeholder={t("bladeForm.weight.placeholder")}
          keyboardType="numeric"
          size="sm"
        />
      </View>

      <Button
        title={
          isCreatingSetup
            ? t("bladeForm.actions.nextStep")
            : t("bladeForm.actions.save")
        }
        onPress={handleFormSubmit}
        isLoading={isSubmitting}
        disabled={isSubmitting}
        variant="primary"
      />
    </View>
  );
}
