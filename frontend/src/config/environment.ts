// Only public display text belongs in this field.
export const previewLabel =
  process.env.PREVIEW_LABEL?.trim().slice(0, 48) || "Local preview";
