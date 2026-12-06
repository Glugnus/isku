import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import { searchPlayersByUsername } from "@/src/features/friends/api/friends-api";
import { FriendProfile } from "@/src/features/friends/types/friends-types";
import { useEffect, useState } from "react";

const DEBOUNCE_MS = 300;

export function useSearchPlayers(query: string) {
  const { profile } = useAuthContext();
  const currentUserId = profile?.id;
  const trimmed = query.trim();
  const isActive = Boolean(currentUserId && trimmed.length >= 2);

  const [results, setResults] = useState<FriendProfile[]>([]);
  const [resolvedQuery, setResolvedQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUserId || trimmed.length < 2) return;

    let isCancelled = false;

    const timer = setTimeout(async () => {
      try {
        const players = await searchPlayersByUsername(trimmed, currentUserId);
        if (!isCancelled) {
          setResults(players);
          setError(null);
          setResolvedQuery(trimmed);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Erreur lors de la recherche."
          );
          setResults([]);
          setResolvedQuery(trimmed);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [trimmed, currentUserId]);

  return {
    results: isActive ? results : [],
    isSearching: isActive && resolvedQuery !== trimmed,
    error: isActive ? error : null,
  };
}
