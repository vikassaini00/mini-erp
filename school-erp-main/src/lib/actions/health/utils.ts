// src/lib/actions/health/utils.ts

import type { GrowthAnalysis } from "@/lib/types/healthTypes";

export function isValidUUID(uuid: string | null | undefined): boolean {
  if (!uuid) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
}

type GrowthStandard = {
  p3: number;
  p15: number;
  p85: number;
  p97: number;
};

// ANALYSIS LOGIC
export function getGrowthStatus(
  value: number | null,
  standard: GrowthStandard | undefined
): GrowthAnalysis {
  if (value === null || !standard) {
    return {
      status: "N/A",
      percentile: "-",
      recommendation: "Missing data for analysis.",
      color: "gray",
    };
  }

  if (value < standard.p3) {
    return {
      status: "Underweight/Short",
      percentile: "<3rd",
      recommendation: "Medical advice recommended.",
      color: "red",
    };
  }

  if (value < standard.p15) {
    return {
      status: "At Risk",
      percentile: "3rd-15th",
      recommendation: "Monitor diet and consult on next doctor visit.",
      color: "yellow",
    };
  }

  if (value <= standard.p85) {
    return {
      status: "Healthy Range",
      percentile: "15th-85th",
      recommendation: "On track.",
      color: "green",
    };
  }

  if (value <= standard.p97) {
    return {
      status: "At Risk",
      percentile: "85th-97th",
      recommendation: "Monitor diet and consult on next doctor visit.",
      color: "yellow",
    };
  }

  return {
    status: "Overweight/Tall",
    percentile: ">97th",
    recommendation: "Medical advice recommended.",
    color: "red",
  };
}
