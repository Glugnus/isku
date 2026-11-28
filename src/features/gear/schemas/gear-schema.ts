import { TFunction } from "i18next";
import { z } from "zod";

export const SPEED_CATEGORIES = [
  "DEF",
  "ALL-",
  "ALL",
  "ALL+",
  "OFF-",
  "OFF",
  "OFF+",
] as const;

export const HANDLE_TYPES = ["FL", "ST", "AN", "CP"] as const;
export const BLADE_AGE_VALUES = ["new", "<6m", "1y", "2y+"] as const;

export const RUBBER_COLOR_VALUES = ["black", "red", "blue", "green"] as const;
export const THICKNESS_VALUES = ["1.7 mm", "1.9 mm", "2.1 mm", "Max"] as const;
export const RUBBER_AGE_VALUES = ["new", "1m", "3m", "6m+"] as const;

export const getBladeSchema = (t: TFunction<"gear">) =>
  z.object({
    name: z.string().trim().min(1, t("validation.bladeNameRequired")),
    speedCategory: z.enum(SPEED_CATEGORIES),
    handleType: z.enum(HANDLE_TYPES),
    agePreset: z.enum(BLADE_AGE_VALUES),
    weightGrams: z
      .string()
      .trim()
      .refine((val) => {
        if (val === "") return true;
        const num = Number(val);
        return !Number.isNaN(num) && num >= 50 && num <= 300;
      }, t("validation.weightInvalid")),
  });

export const getRubberSchema = (t: TFunction<"gear">) =>
  z.object({
    name: z.string().trim().min(1, t("validation.rubberNameRequired")),
    color: z.enum(RUBBER_COLOR_VALUES),
    thickness: z.enum(THICKNESS_VALUES),
    agePreset: z.enum(RUBBER_AGE_VALUES),
  });

export type BladeFormValues = z.infer<ReturnType<typeof getBladeSchema>>;
export type RubberFormValues = z.infer<ReturnType<typeof getRubberSchema>>;
