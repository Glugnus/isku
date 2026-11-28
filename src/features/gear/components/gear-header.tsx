import type { SetupStatus } from "@/src/features/gear/types/gear.types";
import { colors } from "@/src/lib/colors";
import { ChevronDown } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

const STATUS_LABEL_KEY: Record<
  SetupStatus,
  "header.status.active" | "header.status.backup" | "header.status.archived"
> = {
  active: "header.status.active",
  backup: "header.status.backup",
  archived: "header.status.archived",
};

interface GearHeaderProps {
  name: string;
  status?: SetupStatus;
  onPress?: () => void;
}

export default function GearHeader({ name, status, onPress }: GearHeaderProps) {
  const { t } = useTranslation("gear");
  const isActive = status === "active";

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center justify-between rounded-2xl bg-surface p-4 active:opacity-80"
    >
      <View className="flex-1 pr-3">
        <Text
          className="font-oswald text-xl text-white tracking-wide"
          numberOfLines={1}
        >
          {name}
        </Text>
      </View>
      <View className="flex-row items-center gap-2">
        <View
          className={`flex-row items-center gap-2 rounded-full px-3 py-1 border ${isActive ? "bg-primary/15 border-primary/40" : "bg-background/60 border-white/15"}`}
        >
          <View
            className={`size-1.5 rounded-full ${isActive ? "bg-primary" : "bg-muted"}`}
          />
          <Text
            className={`text-xs font-bold ${isActive ? "text-primary" : "text-muted"}`}
          >
            {status ? t(STATUS_LABEL_KEY[status]) : t("header.status.empty")}
          </Text>
        </View>
        {onPress && (
          <View className="size-7 rounded-full bg-white/5 border border-white/10 items-center justify-center">
            <ChevronDown size={16} color={colors.neutral} />
          </View>
        )}
      </View>
    </Pressable>
  );
}
