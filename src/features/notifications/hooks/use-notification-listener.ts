import {
  getActiveGearSetupId,
  incrementGearPlayTime,
} from "@/src/features/gear/api/gear-api";
import { GEAR_WEAR_NOTIFICATION_TYPE } from "@/src/features/notifications/utils/gear-notifications";
import { refreshInactivityNotification } from "@/src/features/notifications/utils/inactivity-notifications";
import {
  setupTrainingNotificationCategory,
  TRAINING_ACTION_CONFIRM,
  TRAINING_ACTION_DISMISS,
  TRAINING_NOTIFICATION_TYPE,
} from "@/src/features/notifications/utils/training-notifications";
import { createTrainingSession } from "@/src/features/training/api/training-api";
import { formatLocalDateKey } from "@/src/features/training/utils/pending-occurrences";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  DEFAULT_ACTION_IDENTIFIER,
  NotificationResponse,
  addNotificationResponseReceivedListener,
  getLastNotificationResponseAsync,
} from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";

const DISMISSED_STORAGE_KEY = "isku_dismissed_training_occurrences";

export const useNotificationListener = (profileId?: string) => {
  const router = useRouter();
  const handledIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    void setupTrainingNotificationCategory().catch(() => {});
  }, []);

  useEffect(() => {
    if (!profileId) return;

    void refreshInactivityNotification();

    const handleResponse = async (response: NotificationResponse | null) => {
      if (!response) return;

      const requestId = response.notification.request.identifier;
      if (handledIdsRef.current.has(requestId)) return;

      const data = response.notification.request.content.data;
      if (!data || typeof data.type !== "string") return;
      const type = data.type;

      handledIdsRef.current.add(requestId);

      try {
        if (type === TRAINING_NOTIFICATION_TYPE) {
          const scheduleId =
            typeof data.scheduleId === "string" ? data.scheduleId : null;
          const durationMinutes =
            typeof data.durationMinutes === "number"
              ? data.durationMinutes
              : 120;
          const actionId = response.actionIdentifier;

          if (actionId === TRAINING_ACTION_CONFIRM) {
            const durationSeconds = durationMinutes * 60;
            const activeSetupId = await getActiveGearSetupId(profileId);
            await createTrainingSession({
              profileId,
              gearSetupId: activeSetupId,
              durationSeconds,
              scheduleId,
            });
            if (activeSetupId) {
              await incrementGearPlayTime(activeSetupId, durationSeconds);
            }
            router.navigate("/(tabs)/profile");
          } else if (actionId === TRAINING_ACTION_DISMISS && scheduleId) {
            const key = `${scheduleId}_${formatLocalDateKey(new Date())}`;
            const raw = await AsyncStorage.getItem(DISMISSED_STORAGE_KEY);
            const existing: string[] = raw ? JSON.parse(raw) : [];
            if (!existing.includes(key)) {
              await AsyncStorage.setItem(
                DISMISSED_STORAGE_KEY,
                JSON.stringify([...existing, key].slice(-50)),
              );
            }
          } else if (actionId === DEFAULT_ACTION_IDENTIFIER) {
            router.navigate("/(tabs)/profile");
          }
          return;
        }

        const matchId = typeof data.matchId === "string" ? data.matchId : null;

        if (type === "match_eve" || type === "match_day") {
          router.navigate("/(tabs)/matches");
        } else if (type === "match_followup" && matchId) {
          router.navigate({
            pathname: "/match/[id]/quick-result",
            params: { id: matchId },
          });
        } else if (type === "match_share" && matchId) {
          router.navigate({
            pathname: "/match/[id]/stories",
            params: { id: matchId },
          });
        } else if (type === GEAR_WEAR_NOTIFICATION_TYPE) {
          router.navigate("/(tabs)/gear");
        }
      } catch (err) {
        console.warn("Failed to handle notification response:", err);
      }
    };

    void getLastNotificationResponseAsync().then(handleResponse);

    const subscription =
      addNotificationResponseReceivedListener(handleResponse);

    return () => {
      subscription.remove();
    };
  }, [profileId, router]);
};
