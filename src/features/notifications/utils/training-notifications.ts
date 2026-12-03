import {
  ensureNotificationPermission,
  isNotificationCategoryEnabled,
} from "@/src/features/notifications/utils/notification-preferences";
import { formatMatchDuration } from "@/src/features/profile/utils/duration-formatter";
import type { TrainingScheduleItem } from "@/src/features/training/components/training-schedule-sheet";
import i18next from "@/src/lib/i18n/config";
import {
  AndroidImportance,
  SchedulableTriggerInputTypes,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  scheduleNotificationAsync,
  setNotificationCategoryAsync,
  setNotificationChannelAsync,
} from "expo-notifications";
import { Platform } from "react-native";

export const TRAINING_CHANNEL_ID = "training-reminders";
export const TRAINING_CATEGORY_ID = "TRAINING_CHECKIN";
export const TRAINING_ACTION_CONFIRM = "CONFIRM_TRAINING";
export const TRAINING_ACTION_DISMISS = "DISMISS_TRAINING";
export const TRAINING_NOTIFICATION_TYPE = "training_reminder";

const REMINDER_DELAY_MINUTES = 15;

export const setupTrainingNotificationCategory = async () => {
  if (Platform.OS === "android") {
    await setNotificationChannelAsync(TRAINING_CHANNEL_ID, {
      name: i18next.t("notifications.messages.training.channelName", {
        ns: "settings",
      }),
      importance: AndroidImportance.DEFAULT,
    });
  }

  await setNotificationCategoryAsync(TRAINING_CATEGORY_ID, [
    {
      identifier: TRAINING_ACTION_CONFIRM,
      buttonTitle: i18next.t("notifications.messages.training.confirmAction", {
        ns: "settings",
      }),
      options: { opensAppToForeground: true },
    },
    {
      identifier: TRAINING_ACTION_DISMISS,
      buttonTitle: i18next.t("notifications.messages.training.dismissAction", {
        ns: "settings",
      }),
      options: { opensAppToForeground: true },
    },
  ]);
};

export const cancelTrainingNotifications = async () => {
  const existing = await getAllScheduledNotificationsAsync();
  const trainingNotifs = existing.filter(
    (n) => n.content.data?.type === TRAINING_NOTIFICATION_TYPE,
  );

  await Promise.all(
    trainingNotifs.map((n) => cancelScheduledNotificationAsync(n.identifier)),
  );
};

const computeReminderTrigger = (
  dayOfWeek: number,
  startTime: string,
  durationMinutes: number,
): { weekday: number; hour: number; minute: number } => {
  const [hoursStr, minutesStr] = startTime.split(":");
  const startMinutesOfDay =
    parseInt(hoursStr ?? "19", 10) * 60 + parseInt(minutesStr ?? "0", 10);

  const totalMinutes =
    startMinutesOfDay + durationMinutes + REMINDER_DELAY_MINUTES;
  const dayOverflow = Math.floor(totalMinutes / (24 * 60));
  const reminderMinutesOfDay = totalMinutes % (24 * 60);

  // ISO dayOfWeek: 1 = Lundi ... 7 = Dimanche
  const adjustedIsoDay = ((dayOfWeek - 1 + dayOverflow) % 7) + 1;
  // expo-notifications weekday: 1 = Dimanche, 2 = Lundi ... 7 = Samedi
  const expoWeekday = (adjustedIsoDay % 7) + 1;

  return {
    weekday: expoWeekday,
    hour: Math.floor(reminderMinutesOfDay / 60),
    minute: reminderMinutesOfDay % 60,
  };
};

export const syncTrainingNotifications = async (
  schedules: TrainingScheduleItem[],
) => {
  try {
    await cancelTrainingNotifications();

    const isEnabled = await isNotificationCategoryEnabled("training");
    if (!isEnabled) return;

    const activeSchedules = schedules.filter((s) => s.isActive);
    if (activeSchedules.length === 0) return;

    const granted = await ensureNotificationPermission();
    if (!granted) return;

    await setupTrainingNotificationCategory();

    for (const schedule of activeSchedules) {
      const { weekday, hour, minute } = computeReminderTrigger(
        schedule.dayOfWeek,
        schedule.startTime,
        schedule.durationMinutes,
      );
      const durationLabel = formatMatchDuration(schedule.durationMinutes * 60);

      await scheduleNotificationAsync({
        content: {
          title: i18next.t("notifications.messages.training.title", {
            ns: "settings",
          }),
          body: i18next.t("notifications.messages.training.body", {
            ns: "settings",
            duration: durationLabel,
          }),
          categoryIdentifier: TRAINING_CATEGORY_ID,
          data: {
            type: TRAINING_NOTIFICATION_TYPE,
            scheduleId: schedule.id,
            durationMinutes: schedule.durationMinutes,
          },
        },
        trigger: {
          type: SchedulableTriggerInputTypes.WEEKLY,
          weekday,
          hour,
          minute,
          channelId: TRAINING_CHANNEL_ID,
        },
      });
    }
  } catch (err) {
    console.warn("Failed to sync training notifications:", err);
  }
};
