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
}

export const useRubberForm = ({
  side,
  initialValues,
  onSubmit,
}: UseRubberFormParams) => {
  const { t } = useTranslation("gear");

  const form = useForm<RubberFormValues>({
    resolver: zodResolver(getRubberSchema(t)),
    defaultValues: {
      name: initialValues?.name ?? "",
      color: initialValues?.color ?? (side === "forehand" ? "black" : "red"),
      thickness: initialValues?.thickness ?? "2.1 mm",
      agePreset: initialValues?.agePreset ?? "new",
    },
  });

  const agePreset = useWatch({
    control: form.control,
    name: "agePreset",
  });

  const copyFromForehand = (forehand: RubberFormValues) => {
    form.setValue("name", forehand.name, { shouldValidate: true });
    form.setValue("thickness", forehand.thickness, { shouldValidate: true });
    form.setValue("agePreset", forehand.agePreset, { shouldValidate: true });
  };

  return {
    control: form.control,
    errors: form.formState.errors,
    isSubmitting: form.formState.isSubmitting,
    agePreset,
    copyFromForehand,
    onSubmit: () => form.handleSubmit(onSubmit)(),
  };
};
