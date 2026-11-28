import { colors } from "@/src/lib/colors";
import { LinearGradient } from "expo-linear-gradient";
import { Sparkles } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export default function GearAiBanner() {
  const { t } = useTranslation("gear");
  return (
    <View className="mb-4 overflow-hidden rounded-2xl border border-primary/70">
      <LinearGradient
        colors={[
          `${colors.primary}22`,
          colors.surface,
          `${colors.secondary}44`,
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View className="flex-row items-center gap-4 px-5 py-3">
          <Sparkles size={26} color={colors.primary} strokeWidth={1.6} />
          <View className="flex-1">
            <Text className="text-base font-bold text-primary">
              {t("aiBanner.title")}
            </Text>
            <Text className="text-xs text-neutral mt-0.5">
              {t("aiBanner.description")}
            </Text>
          </View>
          <View className="rounded-full bg-primary/15 border border-primary/40 px-2.5 py-1">
            <Text className="text-[10px] font-bold uppercase text-primary">
              {t("aiBanner.comingSoon")}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}
