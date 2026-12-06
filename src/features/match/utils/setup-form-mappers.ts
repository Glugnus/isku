import { SetupMatchFormData } from "@/src/features/match/schema/setup-match-schema";

export const mapSetupMatchInfo = (data: SetupMatchFormData) => {
  const matchInfo = {
    format: data.setsToWin,
    mode: data.matchMode,
    location: data.location || null,
    scheduled_at: data.scheduledAt?.toISOString(),
  };

  return matchInfo;
};

export const mapCreateMatchParticipants = (
  data: SetupMatchFormData,
  profileId: string,
  matchId: string,
) => {
  const opponentName =
    data.currentProfilePosition === "p1" ? data.p2Name : data.p1Name;
  const linkedOpponentId =
    data.opponentProfileId &&
    data.opponentUsername &&
    opponentName.trim().toLowerCase() === data.opponentUsername.toLowerCase()
      ? data.opponentProfileId
      : null;

  const team1Participant = {
    match_id: matchId,
    profile_id:
      data.currentProfilePosition === "p1" ? profileId : linkedOpponentId,
    team: 1,
    guest_name:
      data.currentProfilePosition === "p1" || linkedOpponentId
        ? null
        : data.p1Name,
  };

  const team2Participant = {
    match_id: matchId,
    profile_id:
      data.currentProfilePosition === "p2" ? profileId : linkedOpponentId,
    team: 2,
    guest_name:
      data.currentProfilePosition === "p2" || linkedOpponentId
        ? null
        : data.p2Name,
  };

  return [team1Participant, team2Participant];
};

export const mapUpdateMatchParticipants = (
  data: SetupMatchFormData,
  profileId: string,
  matchId: string,
  participantIds: { team1Id: number; team2Id: number },
) => {
  const [team1, team2] = mapCreateMatchParticipants(data, profileId, matchId);

  return [
    { ...team1, id: participantIds.team1Id },
    { ...team2, id: participantIds.team2Id },
  ];
};
