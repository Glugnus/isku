import { colors } from "@/src/lib/colors";
import { Pause, Play, Timer } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

interface MatchTimerBadgeProps {
  formattedTime: string;
  isPaused: boolean;
  onTogglePause: () => void;
}

export default function MatchTimerBadge({
  formattedTime,
  isPaused,
  onTogglePause,
}: MatchTimerBadgeProps) {
  return (
    <Pressable
      onPress={onTogglePause}
      hitSlop={8}
      className={`self-center flex-row items-center gap-2 px-3 py-1 rounded-full border mb-2 active:opacity-75 ${
        isPaused
          ? "bg-primary/15 border-primary/50"
          : "bg-surface/80 border-white/10"
      }`}
    >
      <Timer size={12} color={isPaused ? colors.primary : colors.muted} />
      <Text
        className={`font-oswald text-xs tracking-widest ${
          isPaused ? "text-primary" : "text-white"
        }`}
      >
        {formattedTime}
      </Text>
      <View className="size-4 rounded-full bg-white/10 items-center justify-center">
        {isPaused ? (
          <Play size={9} color={colors.primary} fill={colors.primary} />
        ) : (
          <Pause size={9} color={colors.neutral} fill={colors.neutral} />
        )}
      </View>
    </Pressable>
  );
}
