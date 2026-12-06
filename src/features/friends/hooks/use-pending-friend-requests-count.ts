import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import { getIncomingFriendRequestsCount } from "@/src/features/friends/api/friends-api";
import { usePathname } from "expo-router";
import { useEffect, useState } from "react";
import { AppState } from "react-native";

export function usePendingFriendRequestsCount() {
  const { profile } = useAuthContext();
  const userId = profile?.id;
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let isCancelled = false;

    const load = async () => {
      try {
        const nextCount = await getIncomingFriendRequestsCount(userId);
        if (!isCancelled) {
          setCount(nextCount);
        }
      } catch {
        // Silencieux : ne bloque jamais la navigation
      }
    };

    load();

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        load();
      }
    });

    return () => {
      isCancelled = true;
      subscription.remove();
    };
  }, [userId, pathname]);

  return userId ? count : 0;
}
