import {
  Match,
  MatchPoint,
  MatchSet,
  MatchTeams,
  PlayerKey,
} from "@/src/features/match/types/match.types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface MatchStore {
  match: Match | null;
  teams: MatchTeams | null;
  firstServer: PlayerKey;
  elapsedSeconds: number;
  timerStartedAt: number | null;
  initMatch: (match: Match, teams: MatchTeams) => void;
  resetMatch: () => void;
  setFirstServer: (firstServer: MatchStore["firstServer"]) => void;
  toggleTimer: () => void;
  pauseTimer: () => number;
  sets: MatchSet[];
  points: MatchPoint[];
  addPoint: (point: MatchPoint) => void;
  addSet: (set: MatchSet) => void;
  undoLastPoint: () => void;
  undoLastSet: () => void;
  updateMatchStatus: (status: "planned" | "ongoing" | "completed") => void;
}

export const useMatchStore = create<MatchStore>()(
  persist(
    (set, get) => ({
      match: null,
      teams: null,
      firstServer: "p1",
      elapsedSeconds: 0,
      timerStartedAt: null,

      initMatch: (match, teams) =>
        set({
          match,
          teams,
          sets: [],
          points: [],
          firstServer: "p1",
          elapsedSeconds: 0,
          timerStartedAt: null,
        }),

      resetMatch: () =>
        set({
          match: null,
          teams: null,
          firstServer: "p1",
          sets: [],
          points: [],
          elapsedSeconds: 0,
          timerStartedAt: null,
        }),

      setFirstServer: (firstServer) => set({ firstServer }),

      toggleTimer: () => {
        const { timerStartedAt, elapsedSeconds } = get();
        if (timerStartedAt !== null) {
          const delta = Math.max(
            0,
            Math.floor((Date.now() - timerStartedAt) / 1000),
          );
          set({
            elapsedSeconds: elapsedSeconds + delta,
            timerStartedAt: null,
          });
        } else {
          set({ timerStartedAt: Date.now() });
        }
      },

      pauseTimer: () => {
        const { timerStartedAt, elapsedSeconds } = get();
        if (timerStartedAt === null) return elapsedSeconds;
        const total =
          elapsedSeconds +
          Math.max(0, Math.floor((Date.now() - timerStartedAt) / 1000));
        set({ elapsedSeconds: total, timerStartedAt: null });
        return total;
      },

      sets: [],
      points: [],

      addPoint: (point) =>
        set((state) => ({
          points: [...state.points, point],
        })),

      addSet: (newSet) =>
        set((state) => ({
          sets: [...state.sets, newSet],
        })),

      undoLastPoint: () =>
        set((state) => ({
          points: state.points.slice(0, -1),
        })),

      undoLastSet: () =>
        set((state) => ({
          sets: state.sets.slice(0, -1),
        })),

      updateMatchStatus: (status) =>
        set((state) => ({
          match: state.match ? { ...state.match, status } : null,
          timerStartedAt:
            status === "ongoing" && state.timerStartedAt === null
              ? Date.now()
              : state.timerStartedAt,
        })),
    }),
    {
      name: "isku-match-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        match: state.match,
        teams: state.teams,
        firstServer: state.firstServer,
        sets: state.sets,
        points: state.points,
        elapsedSeconds: state.elapsedSeconds,
        timerStartedAt: state.timerStartedAt,
      }),
    },
  ),
);
