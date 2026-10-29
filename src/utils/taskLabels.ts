export const complexityLabels = [
  "Very low",
  "Low",
  "Medium",
  "High",
  "Very high",
] as const;

export function complexityLabel(complexity: number) {
  return complexityLabels[
    Math.max(1, Math.min(complexity, complexityLabels.length)) - 1
  ];
}
