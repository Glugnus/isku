import {
  DEFAULT_CHANNEL_ID,
  ensureAndroidNotificationChannel,
  ensureNotificationPermission,
  isNotificationCategoryEnabled,
} from "@/src/features/notifications/utils/notification-preferences";
import i18next from "@/src/lib/i18n/config";
import {
  SchedulableTriggerInputTypes,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  scheduleNotificationAsync,
} from "expo-notifications";

export const INACTIVITY_NOTIFICATION_TYPE = "inactivity_reminder";
const INACTIVITY_DAYS = 10;

export const cancelInactivityNotifications = async () => {
  try {
    const existing = await getAllScheduledNotificationsAsync();
    const toCancel = existing.filter(
      (n) => n.content.data?.type === INACTIVITY_NOTIFICATION_TYPE,
    );

    await Promise.all(
      toCancel.map((n) => cancelScheduledNotificationAsync(n.identifier)),
    );
  } catch (err) {
    console.warn("Failed to cancel inactivity notifications:", err);
  }
};

export const refreshInactivityNotification = async () => {
  try {
    await cancelInactivityNotifications();

    const isEnabled = await isNotificationCategoryEnabled("inactivity");
    if (!isEnabled) return;

    const granted = await ensureNotificationPermission();
    if (!granted) return;

    await ensureAndroidNotificationChannel();

    const now = new Date();
    const triggerDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + INACTIVITY_DAYS,
      19,
      0,
      0,
    );

    await scheduleNotificationAsync({
      content: {
        title: i18next.t("notifications.messages.inactivity.title", {
          ns: "settings",
        }),
        body: i18next.t("notifications.messages.inactivity.body", {
          ns: "settings",
        }),
        data: { type: INACTIVITY_NOTIFICATION_TYPE },
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: DEFAULT_CHANNEL_ID,
      },
    });
  } catch (err) {
    console.warn("Failed to refresh inactivity notification:", err);
  }
};
