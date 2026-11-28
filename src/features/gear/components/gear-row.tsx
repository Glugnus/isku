import { colors } from "@/src/lib/colors";
import { Clock, Layers, Pencil, Scale } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

type GearRowTone = "primary" | "secondary" | "danger";

interface GearRowProps {
  badge: string;
  title: string;
  isBlade?: boolean;
  subtitle?: string;
  ageLabel?: string;
  hoursLabel?: string;
  weightLabel?: string | null;
  progress?: number;
  tone?: GearRowTone;
  onPress: () => void;
}

const TONE_STYLES: Record<
  GearRowTone,
  { badge: string; text: string; bar: string }
> = {
  primary: {
    badge: "bg-primary/20 border-primary/40",
    text: "text-primary",
    bar: "bg-primary",
  },
  secondary: {
    badge: "bg-secondary/20 border-secondary/40",
    text: "text-secondary",
    bar: "bg-secondary",
  },
  danger: {
    badge: "bg-red/20 border-red/40",
    text: "text-red",
    bar: "bg-red",
  },
};

export default function GearRow({
  badge,
  title,
  isBlade = false,
  subtitle,
  ageLabel,
  hoursLabel,
  weightLabel,
  progress,
  tone = "primary",
  onPress,
}: GearRowProps) {
  const styles = TONE_STYLES[tone];
  return (
    <Pressable
      onPress={onPress}
      className="rounded-xl bg-background/40 px-2.5 py-2 gap-2 active:opacity-75"
    >
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center gap-2 flex-1 pr-2">
          <View className={`px-1.5 py-0.5 rounded border ${styles.badge}`}>
            <Text className={`text-[9px] font-bold ${styles.text} uppercase`}>
              {badge}
            </Text>
          </View>
          <Text
            className="text-xs text-white font-bold flex-shrink"
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle && (
            <Text className="text-[10px] text-muted" numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
        {isBlade ? (
          <View className="flex-row items-center gap-1.5">
            {ageLabel && (
              <View className="flex-row items-center gap-1">
                <Layers size={11} color={colors.primary} />
                <Text className="text-[11px] font-bold text-white">
                  {ageLabel}
                </Text>
              </View>
            )}
            {hoursLabel && (
              <View className="flex-row items-center gap-1">
                <Clock size={11} color={colors.secondary} />
                <Text className="text-[11px] font-bold text-white">
                  {hoursLabel}
                </Text>
              </View>
            )}
            {weightLabel && (
              <View className="flex-row items-center gap-1">
                <Scale size={11} color={colors.muted} />
                <Text className="text-[11px] font-bold text-white">
                  {weightLabel}
                </Text>
              </View>
            )}
            <Pencil size={11} color={colors.muted} />
          </View>
        ) : (
          <View className="flex-row items-center gap-1.5">
            {progress !== undefined && (
              <Text className={`text-xs font-bold ${styles.text}`}>
                {progress}%
              </Text>
            )}
            <Pencil size={11} color={colors.muted} />
          </View>
        )}
      </View>
      {progress !== undefined && (
        <View className="h-1.5 bg-background rounded-full overflow-hidden">
          <View
            className={`h-full ${styles.bar} rounded-full`}
            style={{ width: `${progress}%` }}
          />
        </View>
      )}
    </Pressable>
  );
}
