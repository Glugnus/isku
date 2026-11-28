import GearAnnotation from "@/src/features/gear/components/gear-annotation";
import { GearHaloBackdrop } from "@/src/features/gear/components/gear-halo-backdrop";
import {
  ComponentSlot,
  GearComponent,
} from "@/src/features/gear/types/gear.types";
import { Image } from "expo-image";
import { View } from "react-native";

interface GearRacketBackgroundProps {
  forehand: Pick<GearComponent, "name" | "thickness">;
  backhand: Pick<GearComponent, "name" | "thickness">;
  blade: Pick<GearComponent, "name" | "speed_category" | "handle_type">;
  onSelectSlot: (slot: ComponentSlot) => void;
}

export default function GearRacketBackground({
  forehand,
  backhand,
  blade,
  onSelectSlot,
}: GearRacketBackgroundProps) {
  return (
    <View
      className="relative w-full items-center justify-center -mt-8"
      style={{ height: 390 }}
    >
      <GearHaloBackdrop
        height={390}
        style={{ position: "absolute", top: 0, left: 0, right: 0 }}
      />

      <Image
        source={require("@/assets/images/isku_racket_transparent.png")}
        style={{ width: "82%", height: 325, marginTop: -8 }}
        contentFit="contain"
      />
      <GearAnnotation
        title={forehand.name}
        subtitle={forehand.thickness}
        side="left"
        top={96}
        width={110}
        onPress={() => onSelectSlot("forehand")}
      />
      <GearAnnotation
        title={backhand.name}
        subtitle={backhand.thickness}
        side="right"
        top={96}
        width={105}
        onPress={() => onSelectSlot("backhand")}
      />
      <GearAnnotation
        title={blade.name}
        subtitle={blade.speed_category}
        side="left"
        slope="up"
        top={185}
        width={175}
        onPress={() => onSelectSlot("blade")}
      />
      <GearAnnotation
        title={blade.handle_type}
        side="right"
        top={245}
        width={175}
        onPress={() => onSelectSlot("blade")}
      />
    </View>
  );
}
