import { colors } from "@/src/lib/colors";
import { Pressable, Text } from "react-native";
import Svg, { Circle, Polyline } from "react-native-svg";

interface GearAnnotationProps {
  title: string | null;
  subtitle?: string | null;
  side: "left" | "right";
  slope?: "down" | "up";
  top: number;
  width?: number;
  onPress?: () => void;
}

const SVG_HEIGHT = 58;

export default function GearAnnotation({
  title,
  subtitle,
  side,
  slope = "down",
  top,
  width = 125,
  onPress,
}: GearAnnotationProps) {
  const isLeft = side === "left";
  const isDown = slope === "down";

  // Coordonnées verticales selon que le coude plonge ("down") ou remonte ("up")
  const lineY = isDown ? 22 : 36;
  const dotY = isDown ? 50 : 8;
  const titleBottom = SVG_HEIGHT - lineY + 4;
  const subtitleTop = isDown ? 26 : 40;

  // Coordonnées horizontales symétriques selon le côté ("left" ou "right")
  const dotX = isLeft ? width - 15 : 10;
  const elbowX = isLeft ? dotX - 35 : dotX + 35;

  const points = isLeft
    ? `0,${lineY} ${elbowX},${lineY} ${dotX},${dotY}`
    : `${dotX},${dotY} ${elbowX},${lineY} ${width},${lineY}`;

  const horizontalAnchor = isLeft ? { left: 0 } : { right: 0 };

  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      style={[{ position: "absolute", top }, horizontalAnchor]}
      className="active:opacity-70"
    >
      <Svg width={width} height={SVG_HEIGHT}>
        <Polyline
          points={points}
          fill="none"
          stroke="rgba(255, 255, 255, 0.85)"
          strokeWidth={1.2}
        />
        <Circle
          cx={dotX}
          cy={dotY}
          r={6.5}
          fill={colors.primary}
          opacity={0.28}
        />
        <Circle cx={dotX} cy={dotY} r={3} fill={colors.primary} />
      </Svg>

      <Text
        style={[
          { position: "absolute", bottom: titleBottom, maxWidth: width },
          horizontalAnchor,
        ]}
        className={`text-[11px] leading-[13px] font-bold text-primary ${
          isLeft ? "text-left" : "text-right"
        }`}
        numberOfLines={2}
      >
        {title}
      </Text>

      <Text
        style={[{ position: "absolute", top: subtitleTop }, horizontalAnchor]}
        className="text-[11px] text-white/90"
        numberOfLines={1}
      >
        {subtitle}
      </Text>
    </Pressable>
  );
}
