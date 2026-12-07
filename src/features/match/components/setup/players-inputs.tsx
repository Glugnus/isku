import ControlledInput from "@/src/components/utils/controlled-input";
import { FriendProfile } from "@/src/features/friends/types/friends-types";
import OpponentPickerSheet from "@/src/features/match/components/setup/opponent-picker-sheet";
import SwapPlayersButton from "@/src/features/match/components/setup/swap-players-button";
import { SetupMatchFormData } from "@/src/features/match/schema/setup-match-schema";
import { colors } from "@/src/lib/colors";
import { ChevronRight, UserCheck, Users, X } from "lucide-react-native";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

export default function PlayersInputs() {
  const { t } = useTranslation("match");
  const { control, setValue } = useFormContext<SetupMatchFormData>();
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const [
    currentPosition,
    opponentProfileId = null,
    opponentUsername = null,
    p1Name = "",
    p2Name = "",
  ] = useWatch({
    control,
    name: [
      "currentProfilePosition",
      "opponentProfileId",
      "opponentUsername",
      "p1Name",
      "p2Name",
    ],
  });
  const opponentField = currentPosition === "p1" ? "p2Name" : "p1Name";
  const opponentValue = currentPosition === "p1" ? p2Name : p1Name;

  const isLinked = Boolean(
    opponentProfileId &&
      opponentUsername &&
      opponentValue.trim().toLowerCase() === opponentUsername.toLowerCase()
  );

  const handleSelectOpponent = (player: FriendProfile) => {
    setValue("opponentProfileId", player.id);
    setValue("opponentUsername", player.username);
    setValue(opponentField, player.username, { shouldValidate: true });
  };

  const handleUnlinkOpponent = () => {
    setValue("opponentProfileId", null);
    setValue("opponentUsername", null);
  };

  return (
    <View className="mb-6">
      <View className="flex-row justify-between items-center gap-4">
        <ControlledInput
          control={control}
          name="p1Name"
          label={t("setup.players.label", { number: 1 })}
          placeholder={t("setup.players.placeholder", { number: 1 })}
          containerClassName="flex-1"
          autoCapitalize="characters"
          uppercase
          returnKeyType="next"
          editable={currentPosition !== "p1"}
        />
        <ControlledInput
          control={control}
          name="p2Name"
          label={t("setup.players.label", { number: 2 })}
          placeholder={t("setup.players.placeholder", { number: 2 })}
          variant="secondary"
          isRight
          containerClassName="flex-1"
          autoCapitalize="characters"
          uppercase
          editable={currentPosition !== "p2"}
        />
      </View>

      {/* Sélecteur d'adversaire Isku */}
      <View className="mt-3">
        {isLinked && opponentUsername ? (
          <View className="flex-row items-center justify-between bg-primary/15 border border-primary/40 rounded-xl px-3.5 py-2.5">
            <Pressable
              onPress={() => setIsPickerOpen(true)}
              className="flex-row items-center gap-2 flex-1 active:opacity-80"
            >
              <UserCheck size={16} color={colors.primary} />
              <Text className="text-primary text-xs font-bold uppercase tracking-wider">
                {t("setup.players.linkedAccount", {
                  username: opponentUsername,
                })}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleUnlinkOpponent}
              hitSlop={10}
              className="p-1 active:opacity-70"
            >
              <X size={16} color={colors.primary} />
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => setIsPickerOpen(true)}
            className="flex-row items-center justify-between bg-surface border border-white/10 rounded-xl px-3.5 py-2.5 active:opacity-80"
          >
            <View className="flex-row items-center gap-2">
              <Users size={16} color={colors.primary} />
              <Text className="text-neutral text-xs font-semibold">
                {t("setup.players.chooseOpponent")}
              </Text>
            </View>
            <ChevronRight size={16} color={colors.muted} />
          </Pressable>
        )}
      </View>

      <SwapPlayersButton />

      <OpponentPickerSheet
        visible={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        selectedProfileId={isLinked ? opponentProfileId : null}
        onSelect={handleSelectOpponent}
      />
    </View>
  );
}
