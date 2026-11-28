import { Tables } from "@/src/types/database.types";

export type GearSetup = Tables<"gear_setups">;

export type SetupStatus = GearSetup["status"];

export type GearComponent = Tables<"gear_components">;
export type ComponentSlot = "blade" | "forehand" | "backhand";

export type GearSetupWithComponents = GearSetup & {
  gear_components: GearComponent[];
};
