export const formatMatchDuration = (
  seconds: number | null | undefined,
): string => {
  if (seconds == null || seconds <= 0) return "-";

  const totalMinutes = Math.round(seconds / 60);
  if (totalMinutes < 1) return `${Math.round(seconds)}s`;

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
};

export const formatSetDuration = (
  seconds: number | null | undefined,
): string => {
  if (seconds == null || seconds <= 0) return "-";

  const rounded = Math.round(seconds);
  const minutes = Math.floor(rounded / 60);
  const secs = rounded % 60;

  if (minutes === 0) return `${secs}s`;
  if (secs === 0) return `${minutes} min`;
  return `${minutes}m ${String(secs).padStart(2, "0")}s`;
};
