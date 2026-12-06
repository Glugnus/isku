import { Text, View } from "react-native";

interface BadgeProps {
  count: number;
  max?: number;
  showZero?: boolean;
  className?: string;
}

export default function Badge({
  count,
  max = 9,
  showZero = false,
  className = "",
}: BadgeProps) {
  if (!showZero && count <= 0) return null;

  const label = count > max ? `${max}+` : count.toString();

  return (
    <View
      className={`min-w-4 h-4 px-1 rounded-full bg-primary items-center justify-center ${className}`}
    >
      <Text className="text-[10px] font-bold text-background leading-none">
        {label}
      </Text>
    </View>
  );
}
