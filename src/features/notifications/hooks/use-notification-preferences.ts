import type {
  NotificationCategory,
  NotificationPreferences,
} from "@/src/features/notifications/components/notifications-settings-sheet";
import {
  cancelInactivityNotifications,
  refreshInactivityNotification,
} from "@/src/features/notifications/utils/inactivity-notifications";
import { cancelAllMatchNotifications } from "@/src/features/notifications/utils/match-notifications";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  getNotificationPreferences,
  saveNotificationPreferences,
} from "@/src/features/notifications/utils/notification-preferences";
import {
  cancelTrainingNotifications,
  syncTrainingNotifications,
} from "@/src/features/notifications/utils/training-notifications";
import { getTrainingSchedules } from "@/src/features/training/api/training-api";
import type { DayOfWeek } from "@/src/features/training/components/training-schedule-sheet";
import { useCallback, useEffect, useState } from "react";

export const useNotificationPreferences = (profileId?: string) => {
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    DEFAULT_NOTIFICATION_PREFERENCES,
  );

  useEffect(() => {
    void getNotificationPreferences().then(setPreferences);
  }, []);

  const toggleCategory = useCallback(
    async (category: NotificationCategory, enabled: boolean) => {
      const next: NotificationPreferences = {
        ...preferences,
        [category]: enabled,
      };
      setPreferences(next);
      await saveNotificationPreferences(next);

      try {
        if (category === "training") {
          if (!enabled) {
            await cancelTrainingNotifications();
          } else if (profileId) {
            const rows = await getTrainingSchedules(profileId);
            await syncTrainingNotifications(
              rows.map((r) => ({
                id: r.id,
                dayOfWeek: r.day_of_week as DayOfWeek,
                startTime: r.start_time.slice(0, 5),
                durationMinutes: r.duration_minutes,
                isActive: r.is_active,
              })),
            );
          }
        } else if (category === "matches" && !enabled) {
          await cancelAllMatchNotifications();
        } else if (category === "inactivity") {
          if (!enabled) {
            await cancelInactivityNotifications();
          } else {
            await refreshInactivityNotification();
          }
        }
      } catch (err) {
        console.warn("Failed to apply notification preference change:", err);
      }
    },
    [preferences, profileId],
  );

  return {
    preferences,
    toggleCategory,
  };
};
