export function getAgeInMonths(dob: Date, recordedOn: Date): number {
  const years = recordedOn.getFullYear() - dob.getFullYear();
  const months = recordedOn.getMonth() - dob.getMonth();
  return years * 12 + months;
}
