import type { GearComponent } from "@/src/features/gear/types/gear.types";
import { calculateRubberHealth } from "@/src/features/gear/utils/gear-utils";
import {
  DEFAULT_CHANNEL_ID,
  ensureAndroidNotificationChannel,
  ensureNotificationPermission,
  isNotificationCategoryEnabled,
} from "@/src/features/notifications/utils/notification-preferences";
import i18next from "@/src/lib/i18n/config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { scheduleNotificationAsync } from "expo-notifications";

export const GEAR_WEAR_NOTIFICATION_TYPE = "gear_wear";
const NOTIFIED_RUBBERS_STORAGE_KEY = "isku_notified_worn_rubbers";
const WEAR_THRESHOLD_PERCENT = 20;

export const checkAndNotifyRubberWear = async (
  components: Pick<
    GearComponent,
    "id" | "name" | "slot" | "installed_at" | "play_time_seconds" | "rubber_type"
  >[],
) => {
  try {
    const isEnabled = await isNotificationCategoryEnabled("gear");
    if (!isEnabled) return;

    const rubbers = components.filter(
      (c) => c.slot === "forehand" || c.slot === "backhand",
    );
    if (rubbers.length === 0) return;

    const raw = await AsyncStorage.getItem(NOTIFIED_RUBBERS_STORAGE_KEY);
    const notifiedIds: string[] = raw ? JSON.parse(raw) : [];
    const notifiedSet = new Set(notifiedIds);

    const newlyWorn = rubbers.filter((rubber) => {
      if (notifiedSet.has(rubber.id)) return false;
      const health = calculateRubberHealth(
        rubber.installed_at,
        rubber.play_time_seconds,
        rubber.rubber_type,
      );
      return health < WEAR_THRESHOLD_PERCENT;
    });

    if (newlyWorn.length === 0) return;

    const granted = await ensureNotificationPermission();
    if (!granted) return;

    await ensureAndroidNotificationChannel();

    for (const rubber of newlyWorn) {
      const sideLabel = i18next.t(
        rubber.slot === "forehand"
          ? "notifications.messages.gearWear.forehand"
          : "notifications.messages.gearWear.backhand",
        { ns: "settings" },
      );
      await scheduleNotificationAsync({
        content: {
          title: i18next.t("notifications.messages.gearWear.title", {
            ns: "settings",
          }),
          body: i18next.t("notifications.messages.gearWear.body", {
            ns: "settings",
            rubber: rubber.name,
            side: sideLabel,
          }),
          data: {
            type: GEAR_WEAR_NOTIFICATION_TYPE,
            componentId: rubber.id,
          },
        },
        trigger: {
          channelId: DEFAULT_CHANNEL_ID,
        },
      });
      notifiedSet.add(rubber.id);
    }

    await AsyncStorage.setItem(
      NOTIFIED_RUBBERS_STORAGE_KEY,
      JSON.stringify(Array.from(notifiedSet).slice(-50)),
    );
  } catch (err) {
    console.warn("Failed to check rubber wear notifications:", err);
  }
};
