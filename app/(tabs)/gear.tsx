import ScreenLayout from "@/src/components/ui/screen-layout";
import ScreenLoader from "@/src/components/ui/screen-loader";
import GearAiBanner from "@/src/features/gear/components/gear-ai-banner";
import GearEmptyState from "@/src/features/gear/components/gear-empty-state";
import GearHeader from "@/src/features/gear/components/gear-header";
import GearRacketBackground from "@/src/features/gear/components/gear-racket-background";
import GearSetupStatus from "@/src/features/gear/components/gear-setup-status";
import GearSheets from "@/src/features/gear/components/gear-sheets";
import { useGearSetups } from "@/src/features/gear/hooks/use-gear-setups";
import { useGearSheets } from "@/src/features/gear/hooks/use-gear-sheets";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export default function GearScreen() {
  const { t } = useTranslation("gear");

  const {
    setups,
    isLoading,
    error,
    currentSetup,
    blade,
    forehand,
    backhand,
    setSelectedSetupId,
    changeSetupStatus,
    createFullSetup,
    saveBlade,
    saveRubber,
    replaceRubber,
  } = useGearSetups();

  const {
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
  } = useGearSheets();

  return (
    <ScreenLayout scrollable edges={["left", "right"]}>
      <GearHeader
        name={currentSetup?.name ?? t("switcher.title")}
        status={currentSetup?.status}
        onPress={currentSetup ? () => openSheet("switcher") : undefined}
      />

      {isLoading ? (
        <ScreenLoader />
      ) : error ? (
        <View className="flex-1 items-center justify-center py-20 px-4">
          <Text className="text-sm text-red text-center">{error}</Text>
        </View>
      ) : !currentSetup ? (
        <GearEmptyState onCreateSetup={startCreateSetup} />
      ) : (
        <>
          <GearRacketBackground
            forehand={{
              name: forehand?.name ?? "-",
              thickness: forehand?.thickness ?? null,
            }}
            backhand={{
              name: backhand?.name ?? "-",
              thickness: backhand?.thickness ?? null,
            }}
            blade={{
              name: blade?.name ?? "-",
              speed_category: blade?.speed_category ?? null,
              handle_type: blade?.handle_type ?? null,
            }}
            onSelectSlot={openSheet}
          />
          <GearSetupStatus
            blade={blade}
            forehand={forehand}
            backhand={backhand}
            weightGrams={currentSetup.weight_grams}
            onSelectSlot={openSheet}
          />
          <GearAiBanner />
        </>
      )}

      <GearSheets
        activeSheet={activeSheet}
        isCreatingSetup={isCreatingSetup}
        draftBlade={draftBlade}
        draftForehand={draftForehand}
        setups={setups}
        currentSetup={currentSetup}
        blade={blade}
        forehand={forehand}
        backhand={backhand}
        onClose={closeSheet}
        onSelectSetup={setSelectedSetupId}
        onChangeStatus={changeSetupStatus}
        onStartCreate={startCreateSetup}
        onPreviousStep={goToPreviousStep}
        onAdvanceFromBlade={advanceFromBlade}
        onAdvanceFromForehand={advanceFromForehand}
        onCreateFullSetup={createFullSetup}
        onSaveBlade={saveBlade}
        onSaveRubber={saveRubber}
        onReplaceRubber={replaceRubber}
      />
    </ScreenLayout>
  );
}
