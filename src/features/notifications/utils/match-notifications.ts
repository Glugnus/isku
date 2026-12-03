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

export const MATCH_NOTIFICATION_TYPES = [
  "match_eve",
  "match_day",
  "match_followup",
  "match_share",
] as const;

export type MatchNotificationType = (typeof MATCH_NOTIFICATION_TYPES)[number];

const isMatchNotificationType = (
  value: unknown,
): value is MatchNotificationType =>
  typeof value === "string" &&
  (MATCH_NOTIFICATION_TYPES as readonly string[]).includes(value);

export const cancelMatchNotifications = async (matchId: string) => {
  try {
    const existing = await getAllScheduledNotificationsAsync();
    const toCancel = existing.filter(
      (n) =>
        n.content.data?.matchId === matchId &&
        (n.content.data?.type === "match_eve" ||
          n.content.data?.type === "match_day" ||
          n.content.data?.type === "match_followup"),
    );

    await Promise.all(
      toCancel.map((n) => cancelScheduledNotificationAsync(n.identifier)),
    );
  } catch (err) {
    console.warn("Failed to cancel match notifications:", err);
  }
};

export const cancelShareMatchNotification = async (matchId: string) => {
  try {
    const existing = await getAllScheduledNotificationsAsync();
    const toCancel = existing.filter(
      (n) =>
        n.content.data?.matchId === matchId &&
        n.content.data?.type === "match_share",
    );

    await Promise.all(
      toCancel.map((n) => cancelScheduledNotificationAsync(n.identifier)),
    );
  } catch (err) {
    console.warn("Failed to cancel share match notification:", err);
  }
};

export const cancelAllMatchNotifications = async () => {
  try {
    const existing = await getAllScheduledNotificationsAsync();
    const toCancel = existing.filter((n) =>
      isMatchNotificationType(n.content.data?.type),
    );

    await Promise.all(
      toCancel.map((n) => cancelScheduledNotificationAsync(n.identifier)),
    );
  } catch (err) {
    console.warn("Failed to cancel all match notifications:", err);
  }
};

export const scheduleMatchNotifications = async ({
  matchId,
  opponentName,
  scheduledAt,
}: {
  matchId: string;
  opponentName?: string | null;
  scheduledAt?: string | null;
}) => {
  try {
    await cancelMatchNotifications(matchId);

    if (!scheduledAt) return;

    const isEnabled = await isNotificationCategoryEnabled("matches");
    if (!isEnabled) return;

    const granted = await ensureNotificationPermission();
    if (!granted) return;

    await ensureAndroidNotificationChannel();

    const matchDate = new Date(scheduledAt);
    if (isNaN(matchDate.getTime())) return;

    const now = new Date();
    const opponent = opponentName?.trim() || null;

    // 1. Veille de match (J-1 à 19h00)
    const eveDate = new Date(
      matchDate.getFullYear(),
      matchDate.getMonth(),
      matchDate.getDate() - 1,
      19,
      0,
      0,
    );
    if (eveDate > now) {
      await scheduleNotificationAsync({
        content: {
          title: i18next.t("notifications.messages.matchEve.title", {
            ns: "settings",
          }),
          body: opponent
            ? i18next.t("notifications.messages.matchEve.body", {
                ns: "settings",
                opponent,
              })
            : i18next.t("notifications.messages.matchEve.bodyGeneric", {
                ns: "settings",
              }),
          data: { type: "match_eve", matchId },
        },
        trigger: {
          type: SchedulableTriggerInputTypes.DATE,
          date: eveDate,
          channelId: DEFAULT_CHANNEL_ID,
        },
      });
    }

    // 2. Jour de match (H-1)
    const dayDate = new Date(matchDate.getTime() - 60 * 60 * 1000);
    if (dayDate > now) {
      await scheduleNotificationAsync({
        content: {
          title: i18next.t("notifications.messages.matchDay.title", {
            ns: "settings",
          }),
          body: opponent
            ? i18next.t("notifications.messages.matchDay.body", {
                ns: "settings",
                opponent,
              })
            : i18next.t("notifications.messages.matchDay.bodyGeneric", {
                ns: "settings",
              }),
          data: { type: "match_day", matchId },
        },
        trigger: {
          type: SchedulableTriggerInputTypes.DATE,
          date: dayDate,
          channelId: DEFAULT_CHANNEL_ID,
        },
      });
    }

    // 3. Lendemain de match non saisi (J+1 à 11h00)
    const followupDate = new Date(
      matchDate.getFullYear(),
      matchDate.getMonth(),
      matchDate.getDate() + 1,
      11,
      0,
      0,
    );
    if (followupDate > now) {
      await scheduleNotificationAsync({
        content: {
          title: i18next.t("notifications.messages.matchFollowup.title", {
            ns: "settings",
          }),
          body: opponent
            ? i18next.t("notifications.messages.matchFollowup.body", {
                ns: "settings",
                opponent,
              })
            : i18next.t("notifications.messages.matchFollowup.bodyGeneric", {
                ns: "settings",
              }),
          data: { type: "match_followup", matchId },
        },
        trigger: {
          type: SchedulableTriggerInputTypes.DATE,
          date: followupDate,
          channelId: DEFAULT_CHANNEL_ID,
        },
      });
    }
  } catch (err) {
    console.warn("Failed to schedule match notifications:", err);
  }
};

export const scheduleShareMatchNotification = async ({
  matchId,
  opponentName,
}: {
  matchId: string;
  opponentName?: string | null;
}) => {
  try {
    await cancelShareMatchNotification(matchId);

    const isEnabled = await isNotificationCategoryEnabled("matches");
    if (!isEnabled) return;

    const granted = await ensureNotificationPermission();
    if (!granted) return;

    await ensureAndroidNotificationChannel();

    const triggerDate = new Date(Date.now() + 60 * 60 * 1000);
    const opponent = opponentName?.trim() || null;

    await scheduleNotificationAsync({
      content: {
        title: i18next.t("notifications.messages.matchShare.title", {
          ns: "settings",
        }),
        body: opponent
          ? i18next.t("notifications.messages.matchShare.body", {
              ns: "settings",
              opponent,
            })
          : i18next.t("notifications.messages.matchShare.bodyGeneric", {
              ns: "settings",
            }),
        data: { type: "match_share", matchId },
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: DEFAULT_CHANNEL_ID,
      },
    });
  } catch (err) {
    console.warn("Failed to schedule share match notification:", err);
  }
};
