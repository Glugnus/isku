import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import {
  createGearSetup,
  getGearSetups,
  replaceGearComponent,
  updateGearComponent,
  updateGearSetup,
  updateGearSetupStatus,
} from "@/src/features/gear/api/gear-api";
import type {
  BladeFormValues,
  RubberFormValues,
} from "@/src/features/gear/schemas/gear-schema";
import type {
  GearSetupWithComponents,
  SetupStatus,
} from "@/src/features/gear/types/gear.types";
import {
  formatThicknessForStorage,
  presetToInstalledAt,
} from "@/src/features/gear/utils/gear-utils";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";

export const useGearSetups = () => {
  const { profile } = useAuthContext();
  const profileId = profile?.id;
  const [setups, setSetups] = useState<GearSetupWithComponents[]>([]);
  const [selectedSetupId, setSelectedSetupId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSetups = useCallback(async () => {
    if (!profileId) {
      setSetups([]);
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const data = await getGearSetups(profileId);
      setSetups(data);

      setSelectedSetupId((currentId) => {
        if (currentId && data.some((s) => s.id === currentId)) {
          return currentId;
        }
        const active = data.find((s) => s.status === "active");
        return active?.id ?? data[0]?.id ?? null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load gear");
    } finally {
      setIsLoading(false);
    }
  }, [profileId]);

  useFocusEffect(
    useCallback(() => {
      fetchSetups();
    }, [fetchSetups]),
  );

  const currentSetup = useMemo(
    () => setups.find((s) => s.id === selectedSetupId) ?? setups[0] ?? null,
    [setups, selectedSetupId],
  );

  const { blade, forehand, backhand } = useMemo(() => {
    const mounted = (currentSetup?.gear_components ?? []).filter(
      (c) => c.unmounted_at === null,
    );
    return {
      blade: mounted.find((c) => c.slot === "blade") ?? null,
      forehand: mounted.find((c) => c.slot === "forehand") ?? null,
      backhand: mounted.find((c) => c.slot === "backhand") ?? null,
    };
  }, [currentSetup]);

  const changeSetupStatus = async (setupId: string, status: SetupStatus) => {
    if (!profile?.id) return;
    await updateGearSetupStatus(profile.id, setupId, status);
    await fetchSetups();
  };

  const createFullSetup = async (
    bladeValues: BladeFormValues,
    forehandValues: RubberFormValues,
    backhandValues: RubberFormValues,
  ) => {
    if (!profile?.id) return;

    const nextNumber = setups.length + 1;
    const isFirstSetup = setups.length === 0;
    const weightGrams = bladeValues.weightGrams
      ? Number(bladeValues.weightGrams)
      : null;

    await createGearSetup({
      profileId: profile.id,
      name: `SETUP ${nextNumber} - ${bladeValues.speedCategory}`,
      weightGrams,
      status: isFirstSetup ? "active" : "backup",
      components: [
        {
          slot: "blade",
          name: bladeValues.name,
          speed_category: bladeValues.speedCategory,
          handle_type: bladeValues.handleType,
          installed_at: presetToInstalledAt(bladeValues.agePreset),
        },
        {
          slot: "forehand",
          name: forehandValues.name,
          rubber_type: forehandValues.rubberType,
          color: forehandValues.color,
          thickness: formatThicknessForStorage(forehandValues.thickness),
          installed_at: presetToInstalledAt(forehandValues.agePreset),
        },
        {
          slot: "backhand",
          name: backhandValues.name,
          rubber_type: backhandValues.rubberType,
          color: backhandValues.color,
          thickness: formatThicknessForStorage(backhandValues.thickness),
          installed_at: presetToInstalledAt(backhandValues.agePreset),
        },
      ],
    });

    await fetchSetups();
  };

  const saveBlade = async (values: BladeFormValues) => {
    if (!currentSetup || !blade) return;

    const weightGrams = values.weightGrams ? Number(values.weightGrams) : null;

    await Promise.all([
      updateGearComponent(blade.id, {
        name: values.name,
        speed_category: values.speedCategory,
        handle_type: values.handleType,
        installed_at: presetToInstalledAt(values.agePreset),
      }),
      updateGearSetup(currentSetup.id, {
        weight_grams: weightGrams,
      }),
    ]);

    await fetchSetups();
  };

  const saveRubber = async (
    side: "forehand" | "backhand",
    values: RubberFormValues,
  ) => {
    const target = side === "forehand" ? forehand : backhand;
    if (!target) return;

    await updateGearComponent(target.id, {
      name: values.name,
      rubber_type: values.rubberType,
      color: values.color,
      thickness: formatThicknessForStorage(values.thickness),
      installed_at: presetToInstalledAt(values.agePreset),
    });

    await fetchSetups();
  };

  const replaceRubber = async (
    side: "forehand" | "backhand",
    values: RubberFormValues,
  ) => {
    const target = side === "forehand" ? forehand : backhand;
    if (!currentSetup || !target) return;

    await replaceGearComponent(target.id, {
      setup_id: currentSetup.id,
      slot: side,
      name: values.name,
      rubber_type: values.rubberType,
      color: values.color,
      thickness: formatThicknessForStorage(values.thickness),
      installed_at: presetToInstalledAt(values.agePreset),
      play_time_seconds: 0,
    });

    await fetchSetups();
  };

  return {
    setups,
    isLoading,
    error,
    selectedSetupId,
    setSelectedSetupId,
    currentSetup,
    blade,
    forehand,
    backhand,
    refetch: fetchSetups,
    changeSetupStatus,
    createFullSetup,
    saveBlade,
    saveRubber,
    replaceRubber,
  };
};
