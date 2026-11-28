import { colors } from "@/src/lib/colors";
import { X } from "lucide-react-native";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export default function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
}: BottomSheetProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <Pressable onPress={onClose} className="flex-1 justify-end bg-black/75">
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="bg-surface rounded-t-3xl border-t border-white/10 px-5 pt-4 pb-8 max-h-[85%]"
          >
            <View className="w-10 h-1 rounded-full bg-muted/40 self-center mb-3" />

            {title && (
              <View className="flex-row items-center justify-between pb-3 mb-3 border-b border-white/10">
                <View className="flex-1 pr-3">
                  <Text className="font-oswald text-lg text-white uppercase tracking-wider">
                    {title}
                  </Text>
                  {subtitle && (
                    <Text className="text-xs text-muted mt-0.5">
                      {subtitle}
                    </Text>
                  )}
                </View>

                <Pressable
                  hitSlop={8}
                  onPress={onClose}
                  className="p-1.5 rounded-full bg-white/10 active:opacity-75"
                >
                  <X size={16} color={colors.neutral} />
                </Pressable>
              </View>
            )}

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              bounces={false}
            >
              {children}
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
