import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import {
  acceptFriendRequest,
  deleteFriendship,
  getFriendships,
  sendFriendRequest,
} from "@/src/features/friends/api/friends-api";
import { FriendshipItem } from "@/src/features/friends/types/friends-types";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";

export function useFriends() {
  const { profile } = useAuthContext();
  const userId = profile?.id;

  const [items, setItems] = useState<FriendshipItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingActionId, setPendingActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) {
      setItems([]);
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const data = await getFriendships(userId);
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger tes amis."
      );
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const friends = useMemo(
    () => items.filter((item) => item.status === "accepted"),
    [items]
  );

  const incomingRequests = useMemo(
    () =>
      items.filter(
        (item) => item.status === "pending" && item.direction === "incoming"
      ),
    [items]
  );

  const outgoingRequests = useMemo(
    () =>
      items.filter(
        (item) => item.status === "pending" && item.direction === "outgoing"
      ),
    [items]
  );

  const sendRequest = useCallback(
    async (addresseeId: string): Promise<boolean> => {
      if (!userId) return false;
      setPendingActionId(addresseeId);
      setError(null);
      try {
        await sendFriendRequest(userId, addresseeId);
        await refresh();
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible d'envoyer la demande."
        );
        return false;
      } finally {
        setPendingActionId(null);
      }
    },
    [userId, refresh]
  );

  const acceptRequest = useCallback(
    async (friendshipId: string): Promise<boolean> => {
      setPendingActionId(friendshipId);
      setError(null);
      try {
        await acceptFriendRequest(friendshipId);
        await refresh();
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible d'accepter la demande."
        );
        return false;
      } finally {
        setPendingActionId(null);
      }
    },
    [refresh]
  );

  const removeFriendship = useCallback(
    async (friendshipId: string): Promise<boolean> => {
      setPendingActionId(friendshipId);
      setError(null);
      try {
        await deleteFriendship(friendshipId);
        await refresh();
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de supprimer cette relation."
        );
        return false;
      } finally {
        setPendingActionId(null);
      }
    },
    [refresh]
  );

  return {
    friends,
    incomingRequests,
    outgoingRequests,
    isLoading,
    pendingActionId,
    error,
    refresh,
    sendRequest,
    acceptRequest,
    removeFriendship,
  };
}
