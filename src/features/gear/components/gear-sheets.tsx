import BottomSheet from "@/src/components/ui/bottom-sheet";
import GearBladeForm from "@/src/features/gear/components/gear-blade-form";
import GearRubberForm from "@/src/features/gear/components/gear-rubber-form";
import GearSwitcherSheet from "@/src/features/gear/components/gear-switcher-sheet";
import type { ActiveSheet } from "@/src/features/gear/hooks/use-gear-sheets";
import type {
  BladeFormValues,
  RubberFormValues,
} from "@/src/features/gear/schemas/gear-schema";
import type {
  GearComponent,
  GearSetupWithComponents,
  SetupStatus,
} from "@/src/features/gear/types/gear.types";
import {
  getBladeInitialValues,
  getRubberInitialValues,
  mapSetupsToSwitcherItems,
} from "@/src/features/gear/utils/gear-utils";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

interface GearSheetsProps {
  activeSheet: ActiveSheet;
  isCreatingSetup: boolean;
  draftBlade?: BladeFormValues;
  draftForehand?: RubberFormValues;
  setups: GearSetupWithComponents[];
  currentSetup: GearSetupWithComponents | null;
  blade: GearComponent | null;
  forehand: GearComponent | null;
  backhand: GearComponent | null;
  onClose: () => void;
  onSelectSetup: (setupId: string) => void;
  onChangeStatus: (setupId: string, status: SetupStatus) => Promise<void>;
  onStartCreate: () => void;
  onPreviousStep: () => void;
  onAdvanceFromBlade: (values: BladeFormValues) => void;
  onAdvanceFromForehand: (values: RubberFormValues) => void;
  onCreateFullSetup: (
    blade: BladeFormValues,
    forehand: RubberFormValues,
    backhand: RubberFormValues,
  ) => Promise<void>;
  onSaveBlade: (values: BladeFormValues) => Promise<void>;
  onSaveRubber: (
    side: "forehand" | "backhand",
    values: RubberFormValues,
  ) => Promise<void>;
  onReplaceRubber: (
    side: "forehand" | "backhand",
    values: RubberFormValues,
  ) => Promise<void>;
}

export default function GearSheets({
  activeSheet,
  isCreatingSetup,
  draftBlade,
  draftForehand,
  setups,
  currentSetup,
  blade,
  forehand,
  backhand,
  onClose,
  onSelectSetup,
  onChangeStatus,
  onStartCreate,
  onPreviousStep,
  onAdvanceFromBlade,
  onAdvanceFromForehand,
  onCreateFullSetup,
  onSaveBlade,
  onSaveRubber,
  onReplaceRubber,
}: GearSheetsProps) {
  const { t } = useTranslation("gear");

  const switcherItems = useMemo(
    () => mapSetupsToSwitcherItems(setups),
    [setups],
  );

  const handleBladeSubmit = async (values: BladeFormValues) => {
    if (isCreatingSetup) {
      onAdvanceFromBlade(values);
      return;
    }
    await onSaveBlade(values);
    onClose();
  };

  const handleRubberSubmit = async (
    side: "forehand" | "backhand",
    values: RubberFormValues,
  ) => {
    if (isCreatingSetup) {
      if (side === "forehand") {
        onAdvanceFromForehand(values);
        return;
      }
      if (draftBlade && draftForehand) {
        await onCreateFullSetup(draftBlade, draftForehand, values);
        onClose();
      }
      return;
    }

    await onSaveRubber(side, values);
    onClose();
  };

  return (
    <>
      <BottomSheet
        visible={activeSheet === "switcher"}
        onClose={onClose}
        title={t("switcher.title")}
        subtitle={t("switcher.subtitle")}
      >
        <GearSwitcherSheet
          setups={switcherItems}
          selectedSetupId={currentSetup?.id ?? ""}
          onSelectSetup={(setupId) => {
            onSelectSetup(setupId);
            onClose();
          }}
          onChangeStatus={onChangeStatus}
          onAddSetup={onStartCreate}
        />
      </BottomSheet>

      <BottomSheet
        visible={activeSheet === "blade"}
        onClose={onClose}
        title={
          isCreatingSetup
            ? t("bladeForm.title.create")
            : t("bladeForm.title.edit")
        }
      >
        {activeSheet === "blade" && (
          <GearBladeForm
            key={
              isCreatingSetup ? "create-blade" : (blade?.id ?? "edit-blade")
            }
            isCreatingSetup={isCreatingSetup}
            initialValues={
              isCreatingSetup
                ? draftBlade
                : getBladeInitialValues(blade, currentSetup?.weight_grams)
            }
            onSubmit={handleBladeSubmit}
          />
        )}
      </BottomSheet>

      <BottomSheet
        visible={activeSheet === "forehand" || activeSheet === "backhand"}
        onClose={onClose}
        title={
          activeSheet === "forehand"
            ? t("rubberForm.title.forehand")
            : t("rubberForm.title.backhand")
        }
      >
        {(activeSheet === "forehand" || activeSheet === "backhand") && (
          <GearRubberForm
            key={`${isCreatingSetup ? "create" : "edit"}-${activeSheet}`}
            side={activeSheet}
            isCreatingSetup={isCreatingSetup}
            initialValues={
              isCreatingSetup
                ? activeSheet === "forehand"
                  ? draftForehand
                  : undefined
                : getRubberInitialValues(
                    activeSheet === "forehand" ? forehand : backhand,
                    activeSheet,
                  )
            }
            forehandDraft={isCreatingSetup ? draftForehand : undefined}
            onBack={onPreviousStep}
            onSubmit={(values) => handleRubberSubmit(activeSheet, values)}
            onReplace={
              isCreatingSetup
                ? undefined
                : async (values) => {
                    await onReplaceRubber(activeSheet, values);
                    onClose();
                  }
            }
          />
        )}
      </BottomSheet>
    </>
  );
}
