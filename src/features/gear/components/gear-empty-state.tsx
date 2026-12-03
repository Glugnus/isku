import Button from "@/src/components/ui/button";
import { colors } from "@/src/lib/colors";
import { Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

interface GearEmptyStateProps {
  onCreateSetup: () => void;
}

export default function GearEmptyState({
  onCreateSetup,
}: GearEmptyStateProps) {
  const { t } = useTranslation("gear");
  return (
    <View className="flex-1 justify-center">
      <View className="mt-2 rounded-3xl border border-primary/40 p-5 items-center">
        <View className="size-12 rounded-2xl bg-primary/15 border border-primary/40 items-center justify-center mb-3">
          <Plus size={24} color={colors.primary} strokeWidth={2.5} />
        </View>
        <Text className="font-oswald text-xl text-white uppercase tracking-wider text-center">
          {t("emptyState.title")}
        </Text>

        <Text className="text-xs text-neutral text-center leading-5 mt-1.5 mb-4 px-2">
          {t("emptyState.description")}
        </Text>

        <View className="w-full">
          <Button
            title={t("emptyState.button")}
            onPress={onCreateSetup}
            variant="primary"
          />
        </View>
      </View>
    </View>
  );
}
