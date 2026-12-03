import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import { MatchDetails } from "@/src/features/match/types/match.types";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

const getMatchGearSummary = (
  match: MatchDetails,
  profileId?: string,
): string | null => {
  if (match.status === "planned" || !profileId) return null;

  const participant = match.match_participants.find(
    (p) => p.profile_id === profileId,
  );
  const setup = participant?.gear_setups;
  if (!setup) return null;

  const mounted = setup.gear_components.filter((c) => c.unmounted_at === null);
  const blade = mounted.find((c) => c.slot === "blade")?.name;
  const forehand = mounted.find((c) => c.slot === "forehand")?.name;
  const backhand = mounted.find((c) => c.slot === "backhand")?.name;

  const rubbers = [forehand, backhand].filter(Boolean).join(" / ");
  const details = [blade, rubbers].filter(Boolean).join(" • ");

  return details || setup.name;
};

export default function StoryTemplateFooter({
  match,
}: {
  match: MatchDetails;
}) {
  const { i18n } = useTranslation();
  const { profile } = useAuthContext();
  const gearSummary = getMatchGearSummary(match, profile?.id);

  return (
    <View className="bg-surface/90 border border-white/10 rounded-2xl p-4 mb-14 gap-2 items-center">
      {match.scheduled_at && (
        <Text className="text-white font-oswald text-base tracking-wide uppercase">
          {new Date(match.scheduled_at).toLocaleDateString(i18n.language, {
            weekday: "short",
            day: "numeric",
            month: "short",
          })}
        </Text>
      )}

      {match.location && (
        <Text className="text-neutral text-xs tracking-wider" numberOfLines={1}>
          📍 {match.location}
        </Text>
      )}
      {match.format && (
        <Text className="text-muted text-[10px] font-bold tracking-widest uppercase">
          {i18n.t("stories:footer.setsToWin", { count: match.format })}
        </Text>
      )}
      {gearSummary && (
        <View className="w-full pt-2 mt-1 border-t border-white/10 items-center">
          <Text
            className="text-primary text-[11px] font-oswald tracking-wider uppercase"
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            🏓 {gearSummary}
          </Text>
        </View>
      )}
    </View>
  );
}
