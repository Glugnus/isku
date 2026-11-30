import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text } from "react-native";

export type SetupFilterOption = {
  id: string;
  name: string;
};

type SetupFilterBarProps = {
  setups: SetupFilterOption[];
  selectedSetupId: string | null;
  onSelectSetup: (setupId: string | null) => void;
};

export default function SetupFilterBar({
  setups,
  selectedSetupId,
  onSelectSetup,
}: SetupFilterBarProps) {
  const { t } = useTranslation("profile");

  if (setups.length === 0) return null;

  const options: { id: string | null; label: string }[] = [
    { id: null, label: t("stats.setupFilter.all") },
    ...setups.map((setup) => ({ id: setup.id, label: setup.name })),
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="mb-4"
      contentContainerStyle={{ gap: 8 }}
    >
      {options.map(({ id, label }) => {
        const isSelected = selectedSetupId === id;
        return (
          <Pressable
            key={id ?? "all"}
            onPress={() => onSelectSetup(id)}
            className={`px-4 py-2 rounded-full border ${
              isSelected
                ? "bg-primary border-primary"
                : "bg-surface border-muted/20"
            }`}
          >
            <Text
              className={`text-sm font-oswald uppercase ${
                isSelected ? "text-white" : "text-muted"
              }`}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
