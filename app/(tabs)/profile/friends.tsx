import ScreenLayout from "@/src/components/ui/screen-layout";
import ScreenLoader from "@/src/components/ui/screen-loader";
import FriendRequestsSection from "@/src/features/friends/components/friend-requests-section";
import FriendsListSection from "@/src/features/friends/components/friends-list-section";
import FriendsSearchSection from "@/src/features/friends/components/friends-search-section";
import { useFriends } from "@/src/features/friends/hooks/use-friends";
import { useSearchPlayers } from "@/src/features/friends/hooks/use-search-players";
import { useMemo, useState } from "react";
import { Text } from "react-native";

export default function FriendsScreen() {
  const [query, setQuery] = useState("");
  const {
    friends,
    incomingRequests,
    outgoingRequests,
    isLoading,
    pendingActionId,
    error,
    sendRequest,
    acceptRequest,
    removeFriendship,
  } = useFriends();
  const {
    results: rawSearchResults,
    isSearching,
    error: searchError,
  } = useSearchPlayers(query);

  const trimmedQuery = query.trim().toLowerCase();

  const friendIds = useMemo(
    () => new Set(friends.map((f) => f.friend.id)),
    [friends]
  );
  const outgoingIds = useMemo(
    () => new Set(outgoingRequests.map((r) => r.friend.id)),
    [outgoingRequests]
  );
  const incomingByFriendId = useMemo(
    () => new Map(incomingRequests.map((r) => [r.friend.id, r])),
    [incomingRequests]
  );

  const searchResults = useMemo(
    () => rawSearchResults.filter((player) => !friendIds.has(player.id)),
    [rawSearchResults, friendIds]
  );

  const filteredFriends = useMemo(() => {
    if (!trimmedQuery) return friends;
    return friends.filter((item) =>
      item.friend.username.toLowerCase().includes(trimmedQuery)
    );
  }, [trimmedQuery, friends]);

  if (isLoading) {
    return (
      <ScreenLayout edges={["left", "right"]}>
        <ScreenLoader />
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout scrollable edges={["left", "right"]}>
      <FriendsSearchSection
        query={query}
        onChangeQuery={setQuery}
        results={searchResults}
        isSearching={isSearching}
        outgoingIds={outgoingIds}
        incomingByFriendId={incomingByFriendId}
        pendingActionId={pendingActionId}
        onSendRequest={sendRequest}
        onAcceptRequest={acceptRequest}
      />

      {(error || searchError) && (
        <Text className="text-danger text-xs text-center mb-4">
          {error ?? searchError}
        </Text>
      )}

      <FriendRequestsSection
        incomingRequests={incomingRequests}
        outgoingRequests={outgoingRequests}
        pendingActionId={pendingActionId}
        onAcceptRequest={acceptRequest}
        onRemoveFriendship={removeFriendship}
      />

      <FriendsListSection friends={filteredFriends} />
    </ScreenLayout>
  );
}
