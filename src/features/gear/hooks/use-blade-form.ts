import {
  BladeFormValues,
  getBladeSchema,
} from "@/src/features/gear/schemas/gear-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface UseBladeFormParams {
  initialValues?: Partial<BladeFormValues>;
  onSubmit: (values: BladeFormValues) => void | Promise<void>;
}

export const useBladeForm = ({
  initialValues,
  onSubmit,
}: UseBladeFormParams) => {
  const { t } = useTranslation("gear");

  const form = useForm<BladeFormValues>({
    resolver: zodResolver(getBladeSchema(t)),
    defaultValues: {
      name: initialValues?.name ?? "",
      speedCategory: initialValues?.speedCategory ?? "OFF+",
      handleType: initialValues?.handleType ?? "FL",
      agePreset: initialValues?.agePreset ?? "new",
      weightGrams: initialValues?.weightGrams ?? "",
    },
  });

  return {
    control: form.control,
    errors: form.formState.errors,
    isSubmitting: form.formState.isSubmitting,
    onSubmit: () => form.handleSubmit(onSubmit)(),
  };
};
