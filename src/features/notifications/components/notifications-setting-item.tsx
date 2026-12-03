import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import NotificationsSettingsSheet from "@/src/features/notifications/components/notifications-settings-sheet";
import { useNotificationPreferences } from "@/src/features/notifications/hooks/use-notification-preferences";
import SettingItem from "@/src/features/settings/components/setting-item";
import { colors } from "@/src/lib/colors";
import { Bell } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function NotificationsSettingItem() {
  const { t } = useTranslation("settings");
  const { profile } = useAuthContext();
  const [isVisible, setIsVisible] = useState(false);
  const { preferences, toggleCategory } = useNotificationPreferences(
    profile?.id,
  );

  const values = Object.values(preferences);
  const activeCount = values.filter(Boolean).length;
  const totalCount = values.length;

  const summaryValue =
    activeCount === totalCount
      ? t("notifications.summaryAll")
      : activeCount === 0
        ? t("notifications.summaryNone")
        : t("notifications.summaryCount", {
            active: activeCount,
            total: totalCount,
          });

  return (
    <>
      <SettingItem
        leftIcon={<Bell size={18} color={colors.primary} />}
        onPress={() => setIsVisible(true)}
        title={t("notifications.label")}
        value={summaryValue}
      />
      <NotificationsSettingsSheet
        visible={isVisible}
        onClose={() => setIsVisible(false)}
        preferences={preferences}
        onToggle={toggleCategory}
      />
    </>
  );
}
