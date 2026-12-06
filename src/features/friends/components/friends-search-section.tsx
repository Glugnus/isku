import SearchInput from "@/src/components/ui/search-input";
import SectionTitle from "@/src/components/ui/section-title";
import FriendRow from "@/src/features/friends/components/friend-row";
import {
  FriendProfile,
  FriendshipItem,
} from "@/src/features/friends/types/friends-types";
import { colors } from "@/src/lib/colors";
import { Check, UserCheck, UserPlus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

interface FriendsSearchSectionProps {
  query: string;
  onChangeQuery: (value: string) => void;
  results: FriendProfile[];
  isSearching: boolean;
  outgoingIds: Set<string>;
  incomingByFriendId: Map<string, FriendshipItem>;
  pendingActionId: string | null;
  onSendRequest: (playerId: string) => void;
  onAcceptRequest: (friendshipId: string) => void;
}

export default function FriendsSearchSection({
  query,
  onChangeQuery,
  results,
  isSearching,
  outgoingIds,
  incomingByFriendId,
  pendingActionId,
  onSendRequest,
  onAcceptRequest,
}: FriendsSearchSectionProps) {
  const { t } = useTranslation("profile");
  const trimmedQuery = query.trim();

  return (
    <>
      <SearchInput
        value={query}
        onChangeText={onChangeQuery}
        placeholder={t("friends.searchPlaceholder")}
        isLoading={isSearching}
      />

      {trimmedQuery.length >= 2 && (
        <View className="mb-6">
          <SectionTitle title={t("friends.sections.foundPlayers")} />
          {isSearching ? null : results.length > 0 ? (
            <View className="gap-2.5">
              {results.map((player) => {
                const isSent = outgoingIds.has(player.id);
                const incoming = incomingByFriendId.get(player.id);
                const isBusy =
                  pendingActionId === player.id ||
                  (incoming && pendingActionId === incoming.friendshipId);

                return (
                  <FriendRow
                    key={player.id}
                    player={player}
                    right={
                      incoming ? (
                        <Pressable
                          onPress={() => onAcceptRequest(incoming.friendshipId)}
                          disabled={Boolean(isBusy)}
                          className="flex-row items-center gap-1.5 px-3 py-2 rounded-lg bg-primary active:opacity-80"
                        >
                          <Check size={15} color={colors.background} />
                          <Text className="text-background text-xs font-bold uppercase">
                            {t("friends.actions.accept")}
                          </Text>
                        </Pressable>
                      ) : (
                        <Pressable
                          onPress={() => onSendRequest(player.id)}
                          disabled={isSent || Boolean(isBusy)}
                          className={`flex-row items-center gap-1.5 px-3 py-2 rounded-lg ${
                            isSent
                              ? "bg-white/5 border border-white/10"
                              : "bg-primary active:opacity-80"
                          }`}
                        >
                          {isBusy ? (
                            <ActivityIndicator
                              size="small"
                              color={colors.background}
                            />
                          ) : isSent ? (
                            <>
                              <UserCheck size={15} color={colors.muted} />
                              <Text className="text-muted text-xs font-bold uppercase">
                                {t("friends.actions.sent")}
                              </Text>
                            </>
                          ) : (
                            <>
                              <UserPlus size={15} color={colors.background} />
                              <Text className="text-background text-xs font-bold uppercase">
                                {t("friends.actions.add")}
                              </Text>
                            </>
                          )}
                        </Pressable>
                      )
                    }
                  />
                );
              })}
            </View>
          ) : (
            <View className="bg-surface/60 border border-white/5 rounded-xl p-4 items-center">
              <Text className="text-muted text-sm text-center">
                {t("friends.empty.noNewPlayers", { query: trimmedQuery })}
              </Text>
            </View>
          )}
        </View>
      )}
    </>
  );
}
