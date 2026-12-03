import Input from "@/src/components/ui/input";
import { colors } from "@/src/lib/colors";
import { Clock } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

const DURATION_PRESETS = ["15", "30", "45", "60"] as const;

interface QuickResultDurationProps {
  value: string;
  onChange: (value: string) => void;
}

export default function QuickResultDuration({
  value,
  onChange,
}: QuickResultDurationProps) {
  const { t } = useTranslation("match");

  return (
    <View className="mt-4 rounded-2xl bg-surface/80 border border-white/10 p-3.5">
      <View className="flex-row items-center gap-1.5 mb-2.5">
        <Clock size={13} color={colors.primary} />
        <Text className="text-[11px] font-bold uppercase tracking-wider text-neutral">
          {t("quickResult.duration.label")}
        </Text>
      </View>

      <View className="flex-row items-center gap-2">
        <View className="flex-row flex-1 gap-1.5">
          {DURATION_PRESETS.map((preset) => {
            const isSelected = value.trim() === preset;
            return (
              <Pressable
                key={preset}
                onPress={() => onChange(isSelected ? "" : preset)}
                className={`flex-1 py-2.5 rounded-xl items-center border ${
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
                  {preset}m
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="w-20">
          <Input
            value={value}
            onChangeText={(text) => onChange(text.replace(/[^0-9]/g, ""))}
            placeholder={t("quickResult.duration.placeholder")}
            keyboardType="numeric"
            maxLength={3}
            size="sm"
          />
        </View>
      </View>
    </View>
  );
}
