import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import {
  deleteFriendship,
  getFriendProfileDetails,
} from "@/src/features/friends/api/friends-api";
import { FriendProfileDetails } from "@/src/features/friends/types/friends-types";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export function useFriendProfile(friendId?: string) {
  const { profile } = useAuthContext();
  const currentUserId = profile?.id;

  const [details, setDetails] = useState<FriendProfileDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRemoving, setIsRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!friendId || !currentUserId) {
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const data = await getFriendProfileDetails(friendId, currentUserId);
      setDetails(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger le profil de cet ami."
      );
    } finally {
      setIsLoading(false);
    }
  }, [friendId, currentUserId]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const removeFriend = useCallback(
    async (friendshipId?: string): Promise<boolean> => {
      if (!friendshipId) return false;
      setIsRemoving(true);
      setError(null);
      try {
        await deleteFriendship(friendshipId);
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de retirer cet ami."
        );
        return false;
      } finally {
        setIsRemoving(false);
      }
    },
    []
  );

  return {
    details,
    isLoading,
    isRemoving,
    error,
    refresh,
    removeFriend,
  };
}
