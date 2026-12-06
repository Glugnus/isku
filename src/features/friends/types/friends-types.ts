import { Tables } from "@/src/types/database.types";

export type FriendshipRow = Tables<"friendships">;
export type FriendshipStatus = FriendshipRow["status"];

export interface FriendProfile {
  id: string;
  username: string;
  avatar_url: string | null;
  stories_shared: number;
}

export interface FriendshipItem {
  friendshipId: string;
  status: FriendshipStatus;
  direction: "incoming" | "outgoing";
  createdAt: string;
  friend: FriendProfile;
}

export interface FriendActiveSetup {
  id: string;
  name: string;
  blade: string | null;
  forehand: string | null;
  backhand: string | null;
}

export interface FriendHeadToHead {
  myWins: number;
  friendWins: number;
  totalMatches: number;
}

export interface FriendQuickStats {
  matchesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
  setsPlayed: number;
  setsWon: number;
  totalMatchDurationSeconds: number;
}

export interface FriendProfileDetails {
  profile: FriendProfile;
  quickStats: FriendQuickStats;
  headToHead: FriendHeadToHead;
  activeSetup: FriendActiveSetup | null;
}
