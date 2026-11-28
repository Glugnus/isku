import { SetupStatus } from "@/src/features/gear/types/gear.types";
import { colors } from "@/src/lib/colors";
import { Archive, Check, Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

export interface SwitcherSetupItem {
  id: string;
  name: string;
  subtitle: string;
  status: SetupStatus;
}

interface GearSwitcherSheetProps {
  setups: SwitcherSetupItem[];
  selectedSetupId: string;
  onSelectSetup: (setupId: string) => void;
  onChangeStatus: (setupId: string, status: SetupStatus) => void;
  onAddSetup: () => void;
}

const STATUS_OPTIONS: {
  value: SetupStatus;
  labelKey:
    | "switcher.status.active"
    | "switcher.status.backup"
    | "switcher.status.archived";
  activeBg: string;
  activeText: string;
}[] = [
  {
    value: "active",
    labelKey: "switcher.status.active",
    activeBg: "bg-primary border-primary",
    activeText: "text-background",
  },
  {
    value: "backup",
    labelKey: "switcher.status.backup",
    activeBg: "bg-secondary border-secondary",
    activeText: "text-white",
  },
  {
    value: "archived",
    labelKey: "switcher.status.archived",
    activeBg: "bg-white/15 border-muted",
    activeText: "text-white",
  },
];

export default function GearSwitcherSheet({
  setups,
  selectedSetupId,
  onSelectSetup,
  onChangeStatus,
  onAddSetup,
}: GearSwitcherSheetProps) {
  const { t } = useTranslation("gear");

  return (
    <View>
      <View className="gap-2.5 mb-4">
        {setups.map((setup) => {
          const isSelected = selectedSetupId === setup.id;

          return (
            <View
              key={setup.id}
              className={`p-3 rounded-2xl border ${
                isSelected
                  ? "bg-primary/10 border-primary"
                  : "bg-background/50 border-white/10"
              }`}
            >
              {/* Sélection du setup affiché */}
              <Pressable
                onPress={() => onSelectSetup(setup.id)}
                className="flex-row items-center justify-between mb-2.5"
              >
                <View className="flex-1 mr-3">
                  <Text
                    className={`font-oswald text-sm tracking-wide ${
                      setup.status === "archived"
                        ? "text-muted line-through"
                        : "text-white"
                    }`}
                  >
                    {setup.name}
                  </Text>
                  <Text
                    className="text-xs text-neutral mt-0.5"
                    numberOfLines={1}
                  >
                    {setup.subtitle}
                  </Text>
                </View>

                <View
                  className={`size-5 rounded-full items-center justify-center border ${
                    isSelected
                      ? "bg-primary border-primary"
                      : "border-muted/40"
                  }`}
                >
                  {isSelected && (
                    <Check size={12} color={colors.background} strokeWidth={3} />
                  )}
                </View>
              </Pressable>

              {/* Sélecteur rapide de statut */}
              <View className="flex-row gap-1.5 pt-2 border-t border-white/10">
                {STATUS_OPTIONS.map((option) => {
                  const isCurrent = setup.status === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => onChangeStatus(setup.id, option.value)}
                      className={`flex-1 py-1.5 rounded-lg items-center flex-row justify-center gap-1 border ${
                        isCurrent
                          ? option.activeBg
                          : "bg-background/60 border-white/5"
                      }`}
                    >
                      {option.value === "archived" && (
                        <Archive
                          size={10}
                          color={isCurrent ? colors.white : colors.muted}
                        />
                      )}
                      <Text
                        className={`text-[10px] font-bold ${
                          isCurrent ? option.activeText : "text-muted"
                        }`}
                      >
                        {t(option.labelKey)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </View>

      {/* Bouton CTA : Ajouter un nouveau setup */}
      <Pressable
        onPress={onAddSetup}
        className="flex-row items-center justify-center gap-2 py-3.5 rounded-2xl border border-dashed border-primary/70 bg-primary/10 active:opacity-80"
      >
        <Plus size={16} color={colors.primary} strokeWidth={2.5} />
        <Text className="text-xs font-bold text-primary uppercase tracking-wider">
          {t("switcher.addSetup")}
        </Text>
      </Pressable>
    </View>
  );
}
