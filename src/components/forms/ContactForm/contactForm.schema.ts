/**
 * Contact Form Schema
 * Validación Zod para formulario de contacto/soporte
 */

import { z } from "zod";

export const contactFormSchema = z.object({
  subject: z
    .string()
    .min(3, "El asunto debe tener al menos 3 caracteres")
    .max(120, "El asunto no puede exceder 120 caracteres"),
  message: z
    .string()
    .min(10, "El mensaje debe tener al menos 10 caracteres")
    .max(2000, "El mensaje no puede exceder 2000 caracteres"),
  category: z.string().optional(),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

export const DEFAULT_CONTACT_FORM_VALUES: ContactFormData = {
  subject: "",
  message: "",
  category: undefined,
};
