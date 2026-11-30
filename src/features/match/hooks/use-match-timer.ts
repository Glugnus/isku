import { useMatchStore } from "@/src/features/match/store/use-match-store";
import { useEffect, useState } from "react";

const formatDuration = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
};

export const useMatchTimer = () => {
  const elapsedSeconds = useMatchStore((s) => s.elapsedSeconds);
  const timerStartedAt = useMatchStore((s) => s.timerStartedAt);
  const toggleTimer = useMatchStore((s) => s.toggleTimer);

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (timerStartedAt === null) return;

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [timerStartedAt]);

  const liveDelta =
    timerStartedAt !== null
      ? Math.max(0, Math.floor((now - timerStartedAt) / 1000))
      : 0;
  const totalSeconds = elapsedSeconds + liveDelta;

  return {
    totalSeconds,
    formattedTime: formatDuration(totalSeconds),
    isPaused: timerStartedAt === null,
    toggleTimer,
  };
};
