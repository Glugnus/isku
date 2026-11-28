import type {
  BladeFormValues,
  RubberFormValues,
} from "@/src/features/gear/schemas/gear-schema";
import { useState } from "react";

export type ActiveSheet = "switcher" | "forehand" | "backhand" | "blade" | null;

export const useGearSheets = () => {
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [isCreatingSetup, setIsCreatingSetup] = useState(false);
  const [draftBlade, setDraftBlade] = useState<BladeFormValues | undefined>();
  const [draftForehand, setDraftForehand] = useState<
    RubberFormValues | undefined
  >();

  const openSheet = (sheet: Exclude<ActiveSheet, null>) => {
    setIsCreatingSetup(false);
    setActiveSheet(sheet);
  };

  const startCreateSetup = () => {
    setDraftBlade(undefined);
    setDraftForehand(undefined);
    setIsCreatingSetup(true);
    setActiveSheet("blade");
  };

  const closeSheet = () => {
    setIsCreatingSetup(false);
    setActiveSheet(null);
  };

  const goToPreviousStep = () => {
    if (activeSheet === "backhand") setActiveSheet("forehand");
    else if (activeSheet === "forehand") setActiveSheet("blade");
  };

  const advanceFromBlade = (values: BladeFormValues) => {
    setDraftBlade(values);
    setActiveSheet("forehand");
  };

  const advanceFromForehand = (values: RubberFormValues) => {
    setDraftForehand(values);
    setActiveSheet("backhand");
  };

  return {
    activeSheet,
    isCreatingSetup,
    draftBlade,
    draftForehand,
    openSheet,
    startCreateSetup,
    closeSheet,
    goToPreviousStep,
    advanceFromBlade,
    advanceFromForehand,
  };
};
