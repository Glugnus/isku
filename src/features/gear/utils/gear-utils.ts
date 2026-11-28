import type { SwitcherSetupItem } from "@/src/features/gear/components/gear-switcher-sheet";
import {
  BladeFormValues,
  HANDLE_TYPES,
  RUBBER_COLOR_VALUES,
  RUBBER_TYPE_VALUES,
  RubberFormValues,
  SPEED_CATEGORIES,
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

export function installedAtToBladePreset(
  installedAt: string,
): BladeFormValues["agePreset"] {
  const days =
    Math.max(0, Date.now() - new Date(installedAt).getTime()) /
    (1000 * 60 * 60 * 24);

  if (days < 30) return "new";
  if (days < 180) return "<6m";
  if (days < 540) return "1y";
  return "2y+";
}

export function installedAtToRubberPreset(
  installedAt: string,
): RubberFormValues["agePreset"] {
  const days =
    Math.max(0, Date.now() - new Date(installedAt).getTime()) /
    (1000 * 60 * 60 * 24);

  if (days < 15) return "new";
  if (days < 60) return "1m";
  if (days < 150) return "3m";
  return "6m+";
}

export function formatPlayTimeHours(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  return `${hours}h`;
}

const RUBBER_LIFESPAN: Record<
  RubberFormValues["rubberType"],
  { days: number; hours: number }
> = {
  inverted: { days: 180, hours: 80 },
  hybrid: { days: 180, hours: 80 },
  short_pips: { days: 300, hours: 120 },
  long_pips: { days: 450, hours: 180 },
  anti: { days: 730, hours: 300 },
};

export function calculateRubberHealth(
  installedAt: string,
  playTimeSeconds: number,
  rubberType?: GearComponent["rubber_type"],
): number {
  const lifespan =
    rubberType && rubberType in RUBBER_LIFESPAN
      ? RUBBER_LIFESPAN[rubberType]
      : RUBBER_LIFESPAN.inverted;

  const elapsedMs = Math.max(0, Date.now() - new Date(installedAt).getTime());
  const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24);
  const elapsedHours = playTimeSeconds / 3600;

  const ageHealth = Math.max(0, 100 - (elapsedDays / lifespan.days) * 100);
  const playHealth = Math.max(0, 100 - (elapsedHours / lifespan.hours) * 100);

  return Math.round(Math.min(ageHealth, playHealth));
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
    agePreset: installedAtToBladePreset(blade.installed_at),
    weightGrams: weightGrams ? String(weightGrams) : "",
  };
}

export function formatThicknessForStorage(value: string): string {
  const normalized = value.trim().replace(",", ".");
  if (normalized.toLowerCase() === "ox") return "OX";
  if (normalized.toLowerCase() === "max") return "Max";
  return `${normalized} mm`;
}

export function parseThicknessForInput(stored: string | null): string {
  if (!stored) return "2.1";
  return stored.replace(/\s*mm$/i, "").trim();
}

export function getRubberInitialValues(
  component: GearComponent | null,
  side: "forehand" | "backhand",
): Partial<RubberFormValues> | undefined {
  if (!component) return undefined;

  return {
    name: component.name,
    rubberType: RUBBER_TYPE_VALUES.includes(
      component.rubber_type as RubberFormValues["rubberType"],
    )
      ? (component.rubber_type as RubberFormValues["rubberType"])
      : "inverted",
    color: RUBBER_COLOR_VALUES.includes(
      component.color as RubberFormValues["color"],
    )
      ? (component.color as RubberFormValues["color"])
      : side === "forehand"
        ? "black"
        : "red",
    thickness: parseThicknessForInput(component.thickness),
    agePreset: installedAtToRubberPreset(component.installed_at),
  };
}
