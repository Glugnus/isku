import { useFetchMatchData } from "@/src/features/profile/hooks/use-fetch-match-data";
import { calculateProfilePerformanceStats } from "@/src/features/profile/utils/performance-stats-calculator";
import { calculateProfileQuickstats } from "@/src/features/profile/utils/quick-stats-calculator";
import { useMemo, useState } from "react";

export const useProfileStats = (profileId?: string) => {
  const { matchesData, isFetching, error, refetch } =
    useFetchMatchData(profileId);
  const [selectedSetupId, setSelectedSetupId] = useState<string | null>(null);

  const availableSetups = useMemo(() => {
    const setupsMap = new Map<string, string>();
    for (const match of matchesData ?? []) {
      if (match.matches?.status !== "completed") continue;
      if (match.gear_setups?.id && match.gear_setups?.name) {
        setupsMap.set(match.gear_setups.id, match.gear_setups.name);
      }
    }
    return Array.from(setupsMap, ([id, name]) => ({ id, name }));
  }, [matchesData]);

  const filteredMatchesData = useMemo(() => {
    if (!matchesData) return [];
    if (!selectedSetupId) return matchesData;
    return matchesData.filter(
      (match) => match.gear_setup_id === selectedSetupId,
    );
  }, [matchesData, selectedSetupId]);

  const { quickStats } = useMemo(
    () => calculateProfileQuickstats(matchesData ?? []),
    [matchesData],
  );

  const { serveStats, performanceStats } = useMemo(
    () => calculateProfilePerformanceStats(filteredMatchesData),
    [filteredMatchesData],
  );

  return {
    quickStats,
    serveStats,
    performanceStats,
    availableSetups,
    selectedSetupId,
    setSelectedSetupId,
    isFetching,
    error,
    refetch,
  };
};
