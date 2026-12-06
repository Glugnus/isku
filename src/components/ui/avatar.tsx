import { Image } from "expo-image";
import { Text, View } from "react-native";

type AvatarSize = "sm" | "md" | "lg";

interface AvatarProps {
  uri?: string | null;
  username: string;
  size?: AvatarSize;
}

const SIZE_STYLES: Record<
  AvatarSize,
  { container: string; text: string }
> = {
  sm: {
    container: "size-10 bg-primary/15 border border-primary/40",
    text: "text-sm",
  },
  md: {
    container: "size-11 bg-primary/15 border border-primary/40",
    text: "text-base",
  },
  lg: {
    container: "size-24 bg-primary/20 border-2 border-primary",
    text: "text-4xl",
  },
};

export default function Avatar({ uri, username, size = "md" }: AvatarProps) {
  const styles = SIZE_STYLES[size];

  return (
    <View
      className={`rounded-full items-center justify-center overflow-hidden ${styles.container}`}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <Text className={`font-oswald text-primary uppercase ${styles.text}`}>
          {username.slice(0, 2)}
        </Text>
      )}
    </View>
  );
}
