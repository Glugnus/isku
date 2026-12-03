import type {
  NotificationCategory,
  NotificationPreferences,
} from "@/src/features/notifications/components/notifications-settings-sheet";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  AndroidImportance,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
} from "expo-notifications";
import { Platform } from "react-native";

const PREFS_STORAGE_KEY = "isku_notification_preferences";
export const DEFAULT_CHANNEL_ID = "isku-reminders";

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  training: true,
  matches: true,
  gear: true,
  inactivity: true,
};

export const getNotificationPreferences =
  async (): Promise<NotificationPreferences> => {
    try {
      const raw = await AsyncStorage.getItem(PREFS_STORAGE_KEY);
      if (!raw) return DEFAULT_NOTIFICATION_PREFERENCES;
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_NOTIFICATION_PREFERENCES,
        ...parsed,
      };
    } catch {
      return DEFAULT_NOTIFICATION_PREFERENCES;
    }
  };

export const saveNotificationPreferences = async (
  prefs: NotificationPreferences,
): Promise<void> => {
  await AsyncStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
};

export const isNotificationCategoryEnabled = async (
  category: NotificationCategory,
): Promise<boolean> => {
  const prefs = await getNotificationPreferences();
  return prefs[category];
};

export const ensureNotificationPermission = async (): Promise<boolean> => {
  const { status: existingStatus } = await getPermissionsAsync();
  if (existingStatus === "granted") return true;

  const { status } = await requestPermissionsAsync();
  return status === "granted";
};

export const ensureAndroidNotificationChannel = async (): Promise<void> => {
  if (Platform.OS !== "android") return;
  await setNotificationChannelAsync(DEFAULT_CHANNEL_ID, {
    name: "Rappels Isku",
    importance: AndroidImportance.DEFAULT,
  });
};
