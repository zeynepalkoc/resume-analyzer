export const MAX_BYTES = 8 * 1024 * 1024;

export function isPdfFile(file: File) {
  const n = file.name.toLowerCase();
  return n.endsWith(".pdf") || file.type === "application/pdf";
}

export function isDocxFile(file: File) {
  const n = file.name.toLowerCase();
  return (
    n.endsWith(".docx") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  );
}

export function isSupportedFile(file: File) {
  return isPdfFile(file) || isDocxFile(file);
}

export function prettyKB(bytes: number) {
  return `${Math.round(bytes / 1024)} KB`;
}