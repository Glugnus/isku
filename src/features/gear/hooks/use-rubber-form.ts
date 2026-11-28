import {
  getRubberSchema,
  RubberFormValues,
} from "@/src/features/gear/schemas/gear-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface UseRubberFormParams {
  side: "forehand" | "backhand";
  initialValues?: Partial<RubberFormValues>;
  onSubmit: (values: RubberFormValues) => void | Promise<void>;
  onReplace?: (values: RubberFormValues) => void | Promise<void>;
}

export const useRubberForm = ({
  side,
  initialValues,
  onSubmit,
  onReplace,
}: UseRubberFormParams) => {
  const { t } = useTranslation("gear");

  const form = useForm<RubberFormValues>({
    resolver: zodResolver(getRubberSchema(t)),
    defaultValues: {
      name: initialValues?.name ?? "",
      rubberType: initialValues?.rubberType ?? "inverted",
      color: initialValues?.color ?? (side === "forehand" ? "black" : "red"),
      thickness: initialValues?.thickness ?? "2.1",
      agePreset: initialValues?.agePreset ?? "new",
    },
  });

  const agePreset = useWatch({
    control: form.control,
    name: "agePreset",
  });

  const thickness = useWatch({
    control: form.control,
    name: "thickness",
  });

  const setThickness = (value: string) => {
    form.setValue("thickness", value, { shouldValidate: true });
  };

  const copyFromForehand = (forehand: RubberFormValues) => {
    form.setValue("name", forehand.name, { shouldValidate: true });
    form.setValue("rubberType", forehand.rubberType, { shouldValidate: true });
    form.setValue("thickness", forehand.thickness, { shouldValidate: true });
    form.setValue("agePreset", forehand.agePreset, { shouldValidate: true });
  };

  return {
    control: form.control,
    errors: form.formState.errors,
    isSubmitting: form.formState.isSubmitting,
    agePreset,
    thickness,
    setThickness,
    copyFromForehand,
    onSubmit: () => form.handleSubmit(onSubmit)(),
    onReplace: onReplace ? () => form.handleSubmit(onReplace)() : undefined,
  };
};
