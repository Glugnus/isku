import Avatar from "@/src/components/ui/avatar";
import { FriendProfile } from "@/src/features/friends/types/friends-types";
import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

interface FriendRowProps {
  player: Pick<FriendProfile, "username" | "avatar_url">;
  subtitle?: ReactNode;
  right?: ReactNode;
  highlighted?: boolean;
  onPress?: () => void;
}

export default function FriendRow({
  player,
  subtitle,
  right,
  highlighted = false,
  onPress,
}: FriendRowProps) {
  const containerClassName = `flex-row items-center justify-between bg-surface border rounded-xl p-3 ${
    highlighted ? "border-primary/20" : "border-white/5"
  }`;

  const content = (
    <>
      <View className="flex-row items-center gap-3 flex-1">
        <Avatar uri={player.avatar_url} username={player.username} />
        <View className="flex-1">
          <Text className="text-white font-semibold text-base">
            @{player.username}
          </Text>
          {subtitle}
        </View>
      </View>
      {right}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        className={`${containerClassName} active:opacity-80`}
      >
        {content}
      </Pressable>
    );
  }

  return <View className={containerClassName}>{content}</View>;
}
