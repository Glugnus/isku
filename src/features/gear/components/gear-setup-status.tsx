import GearRow from "@/src/features/gear/components/gear-row";
import type {
  ComponentSlot,
  GearComponent,
} from "@/src/features/gear/types/gear.types";
import {
  calculateRubberHealth,
  formatAgeMonths,
  formatPlayTimeHours,
} from "@/src/features/gear/utils/gear-utils";
import { colors } from "@/src/lib/colors";
import { Activity } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

interface GearSetupStatusProps {
  blade: GearComponent | null;
  forehand: GearComponent | null;
  backhand: GearComponent | null;
  weightGrams: number | null;
  onSelectSlot: (slot: ComponentSlot) => void;
}

export default function GearSetupStatus({
  blade,
  forehand,
  backhand,
  weightGrams,
  onSelectSlot,
}: GearSetupStatusProps) {
  const { t } = useTranslation("gear");

  return (
    <View className="rounded-3xl bg-surface p-3 mb-3 gap-2">
      <View className="flex-row items-center gap-2">
        <Activity size={14} color={colors.primary} />
        <Text className="font-oswald text-xs text-white uppercase tracking-wider">
          {t("setupStatus.title")}
        </Text>
      </View>

      {blade && (
        <GearRow
          badge="Bois"
          title={blade.name}
          ageLabel={formatAgeMonths(blade.installed_at)}
          hoursLabel={formatPlayTimeHours(blade.play_time_seconds)}
          weightLabel={weightGrams ? `${weightGrams}g` : null}
          isBlade
          onPress={() => onSelectSlot("blade")}
        />
      )}

      {forehand && (
        <GearRow
          badge="CD"
          title={forehand.name}
          tone="secondary"
          subtitle={`• ${formatAgeMonths(forehand.installed_at)} (${formatPlayTimeHours(forehand.play_time_seconds)})`}
          progress={calculateRubberHealth(
            forehand.installed_at,
            forehand.play_time_seconds,
            forehand.rubber_type,
          )}
          onPress={() => onSelectSlot("forehand")}
        />
      )}

      {backhand && (
        <GearRow
          badge="RV"
          title={backhand.name}
          tone="danger"
          subtitle={`• ${formatAgeMonths(backhand.installed_at)} (${formatPlayTimeHours(backhand.play_time_seconds)})`}
          progress={calculateRubberHealth(
            backhand.installed_at,
            backhand.play_time_seconds,
            backhand.rubber_type,
          )}
          onPress={() => onSelectSlot("backhand")}
        />
      )}
    </View>
  );
}
