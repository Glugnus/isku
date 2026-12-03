import BottomSheet from "@/src/components/ui/bottom-sheet";
import { colors } from "@/src/lib/colors";
import { useTranslation } from "react-i18next";
import { Switch, Text, View } from "react-native";

export type NotificationCategory =
  | "training"
  | "matches"
  | "gear"
  | "inactivity";

export type NotificationPreferences = Record<NotificationCategory, boolean>;

const CATEGORIES: NotificationCategory[] = [
  "training",
  "matches",
  "gear",
  "inactivity",
];

interface NotificationsSettingsSheetProps {
  visible: boolean;
  onClose: () => void;
  preferences: NotificationPreferences;
  onToggle: (category: NotificationCategory, enabled: boolean) => void;
}

export default function NotificationsSettingsSheet({
  visible,
  onClose,
  preferences,
  onToggle,
}: NotificationsSettingsSheetProps) {
  const { t } = useTranslation("settings");

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t("notifications.sheet.title")}
      subtitle={t("notifications.sheet.subtitle")}
    >
      <View className="gap-2.5 pb-2">
        {CATEGORIES.map((category) => (
          <View
            key={category}
            className="flex-row items-center justify-between bg-background rounded-xl border border-muted/20 px-4 py-3.5 gap-3"
          >
            <View className="flex-1">
              <Text className="font-oswald text-base uppercase text-white">
                {t(`notifications.sheet.categories.${category}.title`)}
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                {t(`notifications.sheet.categories.${category}.description`)}
              </Text>
            </View>

            <Switch
              value={preferences[category]}
              onValueChange={(value) => onToggle(category, value)}
              trackColor={{
                false: colors.muted,
                true: colors.primary,
              }}
              thumbColor="#FFFFFF"
            />
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
