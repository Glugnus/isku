import { colors } from "@/src/lib/colors";
import { memo } from "react";
import { DimensionValue, View, ViewProps } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";

interface GearHaloBackdropProps extends ViewProps {
  width?: DimensionValue;
  height?: DimensionValue;
}

const MAX_TICK_DISTANCE = 40;

// Pré-calcul unique au chargement du module : uniquement les graduations visibles (flancs 9h et 3h)
const VISIBLE_TICKS = Array.from({ length: 72 }, (_, i) => i * 5)
  .map((angle) => {
    const minDist = Math.min(Math.abs(angle - 90), Math.abs(angle - 270));
    if (minDist > MAX_TICK_DISTANCE) return null;

    const fadeFactor = 1 - minDist / MAX_TICK_DISTANCE;
    const isMajor = angle % 30 === 0;

    return {
      angle,
      y1: isMajor ? -149 : -147,
      strokeWidth: isMajor ? 1 : 0.6,
      opacity: Number(((isMajor ? 0.22 : 0.12) * fadeFactor).toFixed(3)),
    };
  })
  .filter((tick): tick is NonNullable<typeof tick> => tick !== null);

export const GearHaloBackdrop = memo(function GearHaloBackdrop({
  width = "100%",
  height = 390,
  style,
  ...props
}: GearHaloBackdropProps) {
  return (
    <View
      pointerEvents="none"
      style={[{ width, height }, style]}
      {...props}
    >
      <Svg width="100%" height="100%" viewBox="0 0 400 400">
        <Defs>
          {/* 1. Halo bleu profond d'arrière-plan */}
          <RadialGradient id="backLightBlue" cx="50%" cy="46%" r="48%">
            <Stop offset="0%" stopColor={colors.secondary} stopOpacity="0.42" />
            <Stop offset="42%" stopColor="#1244A8" stopOpacity="0.24" />
            <Stop offset="75%" stopColor="#0B2258" stopOpacity="0.09" />
            <Stop offset="100%" stopColor={colors.background} stopOpacity="0" />
          </RadialGradient>

          {/* Cœur lumineux derrière la palette et les revêtements */}
          <RadialGradient id="coreGlow" cx="50%" cy="45%" r="30%">
            <Stop offset="0%" stopColor="#3B9EFF" stopOpacity="0.30" />
            <Stop offset="65%" stopColor={colors.secondary} stopOpacity="0.10" />
            <Stop offset="100%" stopColor={colors.secondary} stopOpacity="0" />
          </RadialGradient>

          {/* Dégradé vertical pour effacer les cercles du radar en haut et en bas */}
          <LinearGradient id="radarVerticalFade" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#2E88FF" stopOpacity="0" />
            <Stop offset="22%" stopColor="#2E88FF" stopOpacity="0.03" />
            <Stop offset="50%" stopColor="#3898FF" stopOpacity="0.18" />
            <Stop offset="78%" stopColor="#2E88FF" stopOpacity="0.03" />
            <Stop offset="100%" stopColor="#2E88FF" stopOpacity="0" />
          </LinearGradient>

          {/* Dégradé pour les arcs latéraux du HUD */}
          <LinearGradient id="hudArcBlue" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#3898FF" stopOpacity="0" />
            <Stop offset="25%" stopColor="#3898FF" stopOpacity="0.04" />
            <Stop offset="50%" stopColor="#47B0FF" stopOpacity="0.22" />
            <Stop offset="75%" stopColor="#3898FF" stopOpacity="0.04" />
            <Stop offset="100%" stopColor={colors.secondary} stopOpacity="0" />
          </LinearGradient>

          {/* 3. Dégradés du socle 3D sous le manche */}
          <RadialGradient id="podiumBlueGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#1E78FF" stopOpacity="0.20" />
            <Stop offset="55%" stopColor="#1244A8" stopOpacity="0.07" />
            <Stop offset="100%" stopColor={colors.background} stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id="podiumGoldGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={colors.primary} stopOpacity="0.32" />
            <Stop offset="40%" stopColor="#F59E0B" stopOpacity="0.10" />
            <Stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </RadialGradient>

          {/* Fondu horizontal large pour les arcs du socle */}
          <LinearGradient id="podiumWideFade" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#1E78FF" stopOpacity="0" />
            <Stop offset="20%" stopColor="#2E88FF" stopOpacity="0.08" />
            <Stop offset="50%" stopColor="#3898FF" stopOpacity="0.22" />
            <Stop offset="80%" stopColor="#2E88FF" stopOpacity="0.08" />
            <Stop offset="100%" stopColor="#1E78FF" stopOpacity="0" />
          </LinearGradient>

          {/* Reflet doré central sous le manche */}
          <LinearGradient id="podiumGoldStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#1E78FF" stopOpacity="0" />
            <Stop offset="30%" stopColor="#3898FF" stopOpacity="0.12" />
            <Stop offset="50%" stopColor={colors.primary} stopOpacity="0.42" />
            <Stop offset="70%" stopColor="#3898FF" stopOpacity="0.12" />
            <Stop offset="100%" stopColor="#1E78FF" stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {/* 1. LUMIÈRE D'AMBIANCE ARRIÈRE-PLAN */}
        <Circle cx="200" cy="182" r="195" fill="url(#backLightBlue)" />
        <Circle cx="200" cy="182" r="125" fill="url(#coreGlow)" />

        {/* 2. RADAR EN FILIGRANE PARTIEL */}
        <G>
          <Circle
            cx="200"
            cy="182"
            r="168"
            fill="none"
            stroke="url(#radarVerticalFade)"
            strokeWidth="0.7"
          />
          <Circle
            cx="200"
            cy="182"
            r="152"
            fill="none"
            stroke="url(#radarVerticalFade)"
            strokeWidth="0.9"
          />

          {/* Arcs latéraux (9h et 3h) */}
          <Path
            d="M 60 120 A 152 152 0 0 0 60 244"
            fill="none"
            stroke="url(#hudArcBlue)"
            strokeWidth="1.2"
          />
          <Path
            d="M 340 120 A 152 152 0 0 1 340 244"
            fill="none"
            stroke="url(#hudArcBlue)"
            strokeWidth="1.2"
          />

          {/* Graduations pré-calculées sur les flancs gauche et droit */}
          <G transform="translate(200, 182)" stroke="#3898FF">
            {VISIBLE_TICKS.map((tick) => (
              <Line
                key={tick.angle}
                y1={tick.y1}
                y2={-142}
                strokeWidth={tick.strokeWidth}
                opacity={tick.opacity}
                transform={`rotate(${tick.angle})`}
              />
            ))}
          </G>

          <Circle
            cx="200"
            cy="182"
            r="132"
            fill="none"
            stroke="url(#radarVerticalFade)"
            strokeWidth="0.7"
          />

          {/* Repères d'axe horizontaux à 9h et 3h */}
          <Line
            x1="14"
            y1="182"
            x2="36"
            y2="182"
            stroke="#3898FF"
            strokeWidth="0.9"
            opacity="0.22"
          />
          <Line
            x1="364"
            y1="182"
            x2="386"
            y2="182"
            stroke="#3898FF"
            strokeWidth="0.9"
            opacity="0.22"
          />
        </G>

        {/* 3. GRAND SOCLE EN PERSPECTIVE */}
        <G transform="translate(0, 12)">
          <Ellipse
            cx="200"
            cy="342"
            rx="185"
            ry="38"
            fill="url(#podiumBlueGlow)"
          />
          <Ellipse
            cx="200"
            cy="338"
            rx="95"
            ry="8"
            fill="url(#podiumGoldGlow)"
          />
          <Line
            x1="70"
            y1="338"
            x2="330"
            y2="338"
            stroke="url(#podiumGoldStroke)"
            strokeWidth="1.2"
          />

          {/* Onde interne */}
          <Path
            d="M 110 338 A 90 18 0 1 0 290 338"
            fill="none"
            stroke="url(#podiumGoldStroke)"
            strokeWidth="0.9"
            opacity="0.75"
          />
          <Path
            d="M 125 332 A 75 12 0 0 1 275 332"
            fill="none"
            stroke="url(#podiumWideFade)"
            strokeWidth="0.6"
            opacity="0.35"
          />

          {/* Onde intermédiaire */}
          <Path
            d="M 55 338 A 145 30 0 1 0 345 338"
            fill="none"
            stroke="url(#podiumWideFade)"
            strokeWidth="1"
          />
          <Path
            d="M 80 328 A 120 20 0 0 1 320 328"
            fill="none"
            stroke="url(#podiumWideFade)"
            strokeWidth="0.6"
            opacity="0.25"
          />

          {/* Grande onde extérieure */}
          <Path
            d="M 12 338 A 188 44 0 1 0 388 338"
            fill="none"
            stroke="url(#podiumWideFade)"
            strokeWidth="0.8"
            opacity="0.7"
          />
        </G>
      </Svg>
    </View>
  );
});
