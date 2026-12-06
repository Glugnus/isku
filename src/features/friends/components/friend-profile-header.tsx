import Avatar from "@/src/components/ui/avatar";
import Button from "@/src/components/ui/button";
import { colors } from "@/src/lib/colors";
import { UserMinus, Zap } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

interface FriendProfileHeaderProps {
  username: string;
  avatarUrl: string | null;
  canRemove: boolean;
  onStartMatch: () => void;
  onRemove: () => void;
}

export default function FriendProfileHeader({
  username,
  avatarUrl,
  canRemove,
  onStartMatch,
  onRemove,
}: FriendProfileHeaderProps) {
  const { t } = useTranslation("profile");

  return (
    <View className="items-center mt-2 mb-6">
      <View className="mb-3">
        <Avatar size="lg" uri={avatarUrl} username={username} />
      </View>
      <Text className="text-2xl font-oswald text-white uppercase tracking-widest">
        @{username}
      </Text>

      <View className="flex-row items-center gap-3 mt-4 w-full">
        <Button
          title={t("friends.actions.startMatch")}
          size="sm"
          variant="primary"
          leftIcon={<Zap size={16} color={colors.background} />}
          className="flex-1"
          onPress={onStartMatch}
        />
        {canRemove && (
          <Button
            title={t("friends.actions.remove")}
            size="sm"
            variant="surface"
            leftIcon={<UserMinus size={16} color={colors.muted} />}
            onPress={onRemove}
          />
        )}
      </View>
    </View>
  );
}
