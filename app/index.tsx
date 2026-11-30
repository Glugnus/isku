import { useAuthContext } from "@/src/features/auth/hooks/use-auth-context";
import { useMatchStore } from "@/src/features/match/store/use-match-store";
import { Redirect } from "expo-router";

export default function Index() {
  const { isLoggedIn } = useAuthContext();
  const match = useMatchStore((state) => state.match);

  if (isLoggedIn && match?.status === "ongoing") {
    return (
      <Redirect
        href={{ pathname: "/match/[id]/tracker", params: { id: match.id } }}
      />
    );
  }

  return <Redirect href={isLoggedIn ? "/(tabs)" : "/(auth)/login"} />;
}
