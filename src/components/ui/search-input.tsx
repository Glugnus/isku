import { colors } from "@/src/lib/colors";
import { Search, X } from "lucide-react-native";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";

interface SearchInputProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  isLoading?: boolean;
  className?: string;
}

export default function SearchInput({
  value,
  onChangeText,
  placeholder,
  isLoading = false,
  className = "bg-surface mt-2 mb-6",
}: SearchInputProps) {
  return (
    <View
      className={`flex-row items-center border border-white/10 rounded-xl px-3.5 py-2.5 ${className}`}
    >
      <Search size={18} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        className="flex-1 text-white text-sm ml-2.5 py-0.5"
      />
      {isLoading ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        value.length > 0 && (
          <Pressable
            onPress={() => onChangeText("")}
            hitSlop={10}
            className="p-1 active:opacity-70"
          >
            <X size={16} color={colors.muted} />
          </Pressable>
        )
      )}
    </View>
  );
}
