import SectionTitle from "@/src/components/ui/section-title";
import FriendRow from "@/src/features/friends/components/friend-row";
import { FriendshipItem } from "@/src/features/friends/types/friends-types";
import { colors } from "@/src/lib/colors";
import { Check, Clock, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

interface FriendRequestsSectionProps {
  incomingRequests: FriendshipItem[];
  outgoingRequests: FriendshipItem[];
  pendingActionId: string | null;
  onAcceptRequest: (friendshipId: string) => void;
  onRemoveFriendship: (friendshipId: string) => void;
}

export default function FriendRequestsSection({
  incomingRequests,
  outgoingRequests,
  pendingActionId,
  onAcceptRequest,
  onRemoveFriendship,
}: FriendRequestsSectionProps) {
  const { t } = useTranslation("profile");

  return (
    <>
      {incomingRequests.length > 0 && (
        <View className="mb-6">
          <SectionTitle
            title={t("friends.sections.incomingRequests", {
              count: incomingRequests.length,
            })}
          />
          <View className="gap-2.5">
            {incomingRequests.map((item) => {
              const isBusy = pendingActionId === item.friendshipId;
              return (
                <FriendRow
                  key={item.friendshipId}
                  player={item.friend}
                  highlighted
                  subtitle={
                    <Text className="text-muted text-xs">
                      {t("friends.status.wantsToAdd")}
                    </Text>
                  }
                  right={
                    <View className="flex-row items-center gap-2">
                      <Pressable
                        onPress={() => onRemoveFriendship(item.friendshipId)}
                        disabled={isBusy}
                        hitSlop={6}
                        className="size-9 rounded-lg bg-white/5 border border-white/10 items-center justify-center active:opacity-70"
                      >
                        <X size={18} color={colors.muted} />
                      </Pressable>
                      <Pressable
                        onPress={() => onAcceptRequest(item.friendshipId)}
                        disabled={isBusy}
                        hitSlop={6}
                        className="size-9 rounded-lg bg-primary items-center justify-center active:opacity-80"
                      >
                        {isBusy ? (
                          <ActivityIndicator
                            size="small"
                            color={colors.background}
                          />
                        ) : (
                          <Check size={18} color={colors.background} />
                        )}
                      </Pressable>
                    </View>
                  }
                />
              );
            })}
          </View>
        </View>
      )}

      {outgoingRequests.length > 0 && (
        <View className="mb-6">
          <SectionTitle
            title={t("friends.sections.outgoingRequests", {
              count: outgoingRequests.length,
            })}
          />
          <View className="gap-2.5">
            {outgoingRequests.map((item) => {
              const isBusy = pendingActionId === item.friendshipId;
              return (
                <FriendRow
                  key={item.friendshipId}
                  player={item.friend}
                  subtitle={
                    <View className="flex-row items-center gap-1 mt-0.5">
                      <Clock size={12} color={colors.muted} />
                      <Text className="text-muted text-xs">
                        {t("friends.status.pending")}
                      </Text>
                    </View>
                  }
                  right={
                    <Pressable
                      onPress={() => onRemoveFriendship(item.friendshipId)}
                      disabled={isBusy}
                      hitSlop={6}
                      className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 active:opacity-70"
                    >
                      {isBusy ? (
                        <ActivityIndicator size="small" color={colors.muted} />
                      ) : (
                        <Text className="text-muted text-xs font-semibold">
                          {t("friends.actions.cancel")}
                        </Text>
                      )}
                    </Pressable>
                  }
                />
              );
            })}
          </View>
        </View>
      )}
    </>
  );
}
