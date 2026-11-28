import type { SwitcherSetupItem } from "@/src/features/gear/components/gear-switcher-sheet";
import {
  BladeFormValues,
  HANDLE_TYPES,
  RUBBER_COLOR_VALUES,
  RubberFormValues,
  SPEED_CATEGORIES,
  THICKNESS_VALUES,
} from "@/src/features/gear/schemas/gear-schema";
import type {
  GearComponent,
  GearSetupWithComponents,
} from "@/src/features/gear/types/gear.types";

type AgePreset = BladeFormValues["agePreset"] | RubberFormValues["agePreset"];

const PRESET_TO_MONTHS: Record<AgePreset, number> = {
  new: 0,
  "1m": 1,
  "<6m": 3,
  "3m": 3,
  "6m+": 6,
  "1y": 12,
  "2y+": 24,
};

export function presetToInstalledAt(preset: AgePreset): string {
  const date = new Date();
  date.setMonth(date.getMonth() - PRESET_TO_MONTHS[preset]);
  return date.toISOString();
}

export function formatPlayTimeHours(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  return `${hours}h`;
}

export function formatAgeMonths(installedAt: string): string {
  const start = new Date(installedAt);
  const now = new Date();
  const months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());

  if (months < 1) return "< 1m";
  return `${months}m`;
}

export function mapSetupsToSwitcherItems(
  setups: GearSetupWithComponents[],
): SwitcherSetupItem[] {
  return setups.map((setup) => {
    const mounted = setup.gear_components.filter(
      (c) => c.unmounted_at === null,
    );
    const blade = mounted.find((c) => c.slot === "blade");
    const fh = mounted.find((c) => c.slot === "forehand");
    const bh = mounted.find((c) => c.slot === "backhand");
    const rubbers = [fh?.name, bh?.name].filter(Boolean).join(" / ");
    const subtitle = [blade?.name, rubbers].filter(Boolean).join(" • ");

    return {
      id: setup.id,
      name: setup.name,
      subtitle,
      status: setup.status,
    };
  });
}

export function getBladeInitialValues(
  blade: GearComponent | null,
  weightGrams: number | null | undefined,
): Partial<BladeFormValues> | undefined {
  if (!blade) return undefined;

  return {
    name: blade.name,
    speedCategory: SPEED_CATEGORIES.includes(
      blade.speed_category as BladeFormValues["speedCategory"],
    )
      ? (blade.speed_category as BladeFormValues["speedCategory"])
      : "OFF+",
    handleType: HANDLE_TYPES.includes(
      blade.handle_type as BladeFormValues["handleType"],
    )
      ? (blade.handle_type as BladeFormValues["handleType"])
      : "FL",
    agePreset: "1y",
    weightGrams: weightGrams ? String(weightGrams) : "",
  };
}

export function getRubberInitialValues(
  component: GearComponent | null,
  side: "forehand" | "backhand",
): Partial<RubberFormValues> | undefined {
  if (!component) return undefined;

  return {
    name: component.name,
    color: RUBBER_COLOR_VALUES.includes(
      component.color as RubberFormValues["color"],
    )
      ? (component.color as RubberFormValues["color"])
      : side === "forehand"
        ? "black"
        : "red",
    thickness: THICKNESS_VALUES.includes(
      component.thickness as RubberFormValues["thickness"],
    )
      ? (component.thickness as RubberFormValues["thickness"])
      : "2.1 mm",
    agePreset: "1m",
  };
}
