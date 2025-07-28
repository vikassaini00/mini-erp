export interface NutritionalInfo {
  calories?: number;
  protein?: string; // e.g., "5g"
  fiber?: string; // e.g., "3g"
  vitamin_c?: string; // e.g., "20mg"
  iron?: string; // e.g., "1.5mg"
  [key: string]: number | string | undefined;
}

export function getMealBenefitsFromNutrition(nutrition: NutritionalInfo): string[] {
  const benefits: string[] = [];

  // Helper to extract numeric value from string (e.g., "5g" => 5)
  const toNumber = (val?: string | number): number => {
    if (typeof val === "number") return val;
    if (typeof val === "string") {
      const cleaned = val.replace(/[^0-9.]/g, "");
      return parseFloat(cleaned) || 0;
    }
    return 0;
  };

  const fiber = toNumber(nutrition.fiber);
  if (fiber >= 3) benefits.push("Supports digestion");

  const protein = toNumber(nutrition.protein);
  if (protein >= 5) benefits.push("Promotes muscle growth");

  const vitaminC = toNumber(nutrition.vitamin_c);
  if (vitaminC >= 10) benefits.push("Boosts immunity");

  const iron = toNumber(nutrition.iron);
  if (iron >= 1) benefits.push("Supports blood health");

  const calories = toNumber(nutrition.calories);
  if (calories >= 300) benefits.push("Provides energy");

  return benefits;
}
