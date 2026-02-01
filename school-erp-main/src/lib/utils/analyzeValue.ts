//src/lib/utils/analyzeValue.ts

interface PercentileStandard {
  p3: number;
  p15: number;
  p85: number;
  p97: number;
}
function getPercentileLabel(value: number, standard: PercentileStandard): string {
  if (value < standard.p3) return "<3rd";
  if (value < standard.p15) return "3rd–15th";
  if (value < standard.p85) return "15th–85th";
  if (value < standard.p97) return "85th–97th";
  return ">97th";
}

export function analyzeValue(
  value: number | null,
  standard: PercentileStandard | null,
  type: "height" | "weight"
) {
  if (value == null || !standard) {
    return { percentile: "-", status: "Unknown", color: "gray" };
  }

  const label = getPercentileLabel(value, standard);

  let status = "";
  let color = "gray";

  if (value < standard.p3) {
    status = type === "height" ? "Short" : "Underweight";
    color = "red";
  } else if (value < standard.p15) {
    status = "At Risk";
    color = "yellow";
  } else if (value < standard.p85) {
    status = "Healthy";
    color = "green";
  } else if (value < standard.p97) {
    status = type === "height" ? "Tall" : "Overweight";
    color = "yellow";
  } else {
    status = type === "height" ? "Very Tall" : "Obese";
    color = "red";
  }

  return { percentile: label, status, color };
}
