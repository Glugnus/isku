import Avatar from "@/src/components/ui/avatar";
import BottomSheet from "@/src/components/ui/bottom-sheet";
import SearchInput from "@/src/components/ui/search-input";
import SectionTitle from "@/src/components/ui/section-title";
import { useFriends } from "@/src/features/friends/hooks/use-friends";
import { useSearchPlayers } from "@/src/features/friends/hooks/use-search-players";
import { FriendProfile } from "@/src/features/friends/types/friends-types";
import { colors } from "@/src/lib/colors";
import { Check, Users } from "lucide-react-native";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

interface OpponentPickerSheetProps {
  visible: boolean;
  onClose: () => void;
  selectedProfileId: string | null;
  onSelect: (player: FriendProfile) => void;
}

function PlayerRow({
  player,
  isSelected,
  onPress,
}: {
  player: FriendProfile;
  isSelected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center justify-between rounded-xl p-3 border active:opacity-80 ${
        isSelected
          ? "bg-primary/15 border-primary/50"
          : "bg-background/60 border-white/5"
      }`}
    >
      <View className="flex-row items-center gap-3 flex-1">
        <Avatar
          size="sm"
          uri={player.avatar_url}
          username={player.username}
        />
        <Text className="text-white font-semibold text-base">
          @{player.username}
        </Text>
      </View>
      {isSelected && <Check size={18} color={colors.primary} />}
    </Pressable>
  );
}

export default function OpponentPickerSheet({
  visible,
  onClose,
  selectedProfileId,
  onSelect,
}: OpponentPickerSheetProps) {
  const { t } = useTranslation("match");
  const [query, setQuery] = useState("");
  const { friends, isLoading } = useFriends();
  const { results: rawSearchResults, isSearching } = useSearchPlayers(query);

  const trimmedQuery = query.trim().toLowerCase();

  const friendIds = useMemo(
    () => new Set(friends.map((f) => f.friend.id)),
    [friends]
  );

  const filteredFriends = useMemo(() => {
    if (!trimmedQuery) return friends;
    return friends.filter((item) =>
      item.friend.username.toLowerCase().includes(trimmedQuery)
    );
  }, [trimmedQuery, friends]);

  const otherPlayers = useMemo(
    () => rawSearchResults.filter((p) => !friendIds.has(p.id)),
    [rawSearchResults, friendIds]
  );

  const handleSelect = (player: FriendProfile) => {
    onSelect(player);
    setQuery("");
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t("setup.opponentPicker.title")}
      subtitle={t("setup.opponentPicker.subtitle")}
    >
      <SearchInput
        value={query}
        onChangeText={setQuery}
        placeholder={t("setup.opponentPicker.searchPlaceholder")}
        isLoading={isSearching}
        className="bg-background mb-5"
      />

      <View className="mb-5">
        <SectionTitle
          title={t("setup.opponentPicker.myFriends", {
            count: filteredFriends.length,
          })}
        />
        {isLoading ? (
          <ActivityIndicator color={colors.primary} className="my-4" />
        ) : filteredFriends.length > 0 ? (
          <View className="gap-2">
            {filteredFriends.map((item) => (
              <PlayerRow
                key={item.friendshipId}
                player={item.friend}
                isSelected={selectedProfileId === item.friend.id}
                onPress={() => handleSelect(item.friend)}
              />
            ))}
          </View>
        ) : (
          <View className="bg-background/40 border border-white/5 rounded-xl p-4 items-center">
            <Users size={22} color={colors.muted} />
            <Text className="text-muted text-xs text-center mt-2">
              {trimmedQuery
                ? t("setup.opponentPicker.noMatchingFriend", {
                    query: query.trim(),
                  })
                : t("setup.opponentPicker.noFriendsYet")}
            </Text>
          </View>
        )}
      </View>

      {trimmedQuery.length >= 2 && (
        <View className="mb-2">
          <SectionTitle title={t("setup.opponentPicker.otherPlayers")} />
          {isSearching ? null : otherPlayers.length > 0 ? (
            <View className="gap-2">
              {otherPlayers.map((player) => (
                <PlayerRow
                  key={player.id}
                  player={player}
                  isSelected={selectedProfileId === player.id}
                  onPress={() => handleSelect(player)}
                />
              ))}
            </View>
          ) : (
            <View className="bg-background/40 border border-white/5 rounded-xl p-4 items-center">
              <Text className="text-muted text-xs text-center">
                {t("setup.opponentPicker.noOtherPlayers", {
                  query: query.trim(),
                })}
              </Text>
            </View>
          )}
        </View>
      )}
    </BottomSheet>
  );
}
