import { ReactNode } from "react";
import { Text, View } from "react-native";

export default function ProfileStatCard({
  title,
  icon,
  headerAction,
  children,
}: {
  title: string;
  icon: ReactNode;
  headerAction?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View className="bg-surface rounded-2xl border border-muted/20 p-6 mb-4">
      <View className="flex-row items-center justify-between mb-6">
        <View className="flex-row items-center">
          <View className="mr-3">{icon}</View>
          <Text className="text-xl font-oswald text-white uppercase">
            {title}
          </Text>
        </View>
        {headerAction}
      </View>
      {children}
    </View>
  );
}
