import MatchTimerBadge from "@/src/features/match/components/tracker/match-timer-badge";
import TrackerHeaderPlayer from "@/src/features/match/components/tracker/tracker-header-players";
import { useMatchTimer } from "@/src/features/match/hooks/use-match-timer";
import { MatchSet, PlayerKey } from "@/src/features/match/types/match.types";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

interface TrackerHeaderProps {
  p1Name: string;
  p2Name: string;
  currentServer: PlayerKey;
  servesLeft: number;
  sets: MatchSet[];
  p1Score: number;
  p2Score: number;
  currentSet: number;
}

export default function TrackerHeader({
  p1Name,
  p2Name,
  currentServer,
  servesLeft,
  sets,
  p1Score,
  p2Score,
  currentSet,
}: TrackerHeaderProps) {
  const { t } = useTranslation("match");
  const { formattedTime, isPaused, toggleTimer } = useMatchTimer();
  return (
    <View>
      <View className="py-3 flex-row items-center justify-between">
        <TrackerHeaderPlayer
          name={p1Name}
          isServing={currentServer === "p1"}
          align="left"
          servesLeft={servesLeft}
          playerKey="p1"
        />
        <View className="items-center px-4 py-1.5 bg-background rounded-xl border border-muted/30 mx-1">
          <Text className="text-muted text-[8px] font-bold uppercase tracking-widest">
            {t("tracker.header.setLabel", { number: currentSet }).toUpperCase()}
          </Text>
          <Text className="text-white text-lg font-oswald tracking-widest">
            <Text className="text-primary">{p1Score}</Text> -{" "}
            <Text className="text-secondary">{p2Score}</Text>
          </Text>
        </View>
        <TrackerHeaderPlayer
          name={p2Name}
          isServing={currentServer === "p2"}
          align="right"
          servesLeft={servesLeft}
          playerKey="p2"
        />
      </View>
      <MatchTimerBadge
        formattedTime={formattedTime}
        isPaused={isPaused}
        onTogglePause={toggleTimer}
      />
      {sets.length > 0 && (
        <View className="flex-row items-center justify-center gap-x-3 pt-2 px-4 bg-background/60 border-t border-muted/20">
          <Text className="text-muted text-[10px] font-bold uppercase tracking-wider">
            {t("tracker.header.previousSets")}
          </Text>
          <View className="flex-row items-center gap-x-2">
            {sets.map((set) => (
              <View
                key={`set-${set.setNumber}`}
                className="bg-surface px-2.5 py-0.5 rounded-md border border-muted/30 flex-row items-center gap-x-1"
              >
                <Text className="text-muted text-[9px] font-bold">
                  {t("tracker.header.setShort", { number: set.setNumber })}
                </Text>
                <Text className="text-primary text-xs font-oswald">
                  {set.p1SetScore}
                </Text>
                <Text className="text-muted text-[10px]">-</Text>
                <Text className="text-secondary text-xs font-oswald">
                  {set.p2SetScore}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}
