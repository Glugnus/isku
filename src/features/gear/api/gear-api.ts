import type {
  GearSetupWithComponents,
  SetupStatus,
} from "@/src/features/gear/types/gear.types";
import { checkAndNotifyRubberWear } from "@/src/features/notifications/utils/gear-notifications";
import { supabase } from "@/src/lib/supabase";
import type { TablesInsert, TablesUpdate } from "@/src/types/database.types";

export const getActiveGearSetupId = async (
  profileId: string,
): Promise<string | null> => {
  const { data, error } = await supabase
    .from("gear_setups")
    .select("id")
    .eq("profile_id", profileId)
    .eq("status", "active")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data?.id ?? null;
};

export const getGearSetups = async (
  profileId: string,
): Promise<GearSetupWithComponents[]> => {
  const { data, error } = await supabase
    .from("gear_setups")
    .select("*, gear_components(*)")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as GearSetupWithComponents[];
};

export const updateGearSetupStatus = async (
  profileId: string,
  setupId: string,
  status: SetupStatus,
): Promise<void> => {
  if (status === "active") {
    const { error: resetError } = await supabase
      .from("gear_setups")
      .update({ status: "backup" })
      .eq("profile_id", profileId)
      .eq("status", "active")
      .neq("id", setupId);

    if (resetError) throw new Error(resetError.message);
  }

  const { error } = await supabase
    .from("gear_setups")
    .update({ status })
    .eq("id", setupId);

  if (error) throw new Error(error.message);
};

export const createGearSetup = async (params: {
  profileId: string;
  name: string;
  weightGrams: number | null;
  status?: SetupStatus;
  components: Omit<TablesInsert<"gear_components">, "setup_id">[];
}): Promise<void> => {
  const {
    profileId,
    name,
    weightGrams,
    status = "backup",
    components,
  } = params;

  const { data: setup, error: setupError } = await supabase
    .from("gear_setups")
    .insert({
      profile_id: profileId,
      name,
      weight_grams: weightGrams,
      status: status === "active" ? "backup" : status,
    })
    .select("id")
    .single();

  if (setupError) throw new Error(setupError.message);

  const { error: componentsError } = await supabase
    .from("gear_components")
    .insert(
      components.map((component) => ({
        ...component,
        setup_id: setup.id,
      })),
    );

  if (componentsError) throw new Error(componentsError.message);

  if (status === "active") {
    await updateGearSetupStatus(profileId, setup.id, "active");
  }
};

export const updateGearSetup = async (
  setupId: string,
  updates: TablesUpdate<"gear_setups">,
): Promise<void> => {
  const { error } = await supabase
    .from("gear_setups")
    .update(updates)
    .eq("id", setupId);

  if (error) throw new Error(error.message);
};

export const updateGearComponent = async (
  componentId: string,
  updates: TablesUpdate<"gear_components">,
): Promise<void> => {
  const { error } = await supabase
    .from("gear_components")
    .update(updates)
    .eq("id", componentId);

  if (error) throw new Error(error.message);
};

export const replaceGearComponent = async (
  oldComponentId: string,
  newComponent: TablesInsert<"gear_components">,
): Promise<void> => {
  const { error: unmountError } = await supabase
    .from("gear_components")
    .update({ unmounted_at: new Date().toISOString() })
    .eq("id", oldComponentId);

  if (unmountError) throw new Error(unmountError.message);

  const { error: insertError } = await supabase
    .from("gear_components")
    .insert(newComponent);

  if (insertError) throw new Error(insertError.message);
};

export const incrementGearPlayTime = async (
  setupId: string,
  addedSeconds: number,
): Promise<void> => {
  if (addedSeconds <= 0) return;

  const { data: mountedComponents, error: fetchError } = await supabase
    .from("gear_components")
    .select("id, name, slot, installed_at, play_time_seconds, rubber_type")
    .eq("setup_id", setupId)
    .is("unmounted_at", null);

  if (fetchError) throw new Error(fetchError.message);
  if (!mountedComponents?.length) return;

  await Promise.all(
    mountedComponents.map(async (component) => {
      const { error } = await supabase
        .from("gear_components")
        .update({
          play_time_seconds: component.play_time_seconds + addedSeconds,
        })
        .eq("id", component.id);

      if (error) throw new Error(error.message);
    }),
  );

  void checkAndNotifyRubberWear(
    mountedComponents.map((component) => ({
      ...component,
      play_time_seconds: component.play_time_seconds + addedSeconds,
    })),
  );
};
