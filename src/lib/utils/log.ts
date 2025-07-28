export function logRpcError(label: string, error: unknown): string {
  if (error instanceof Error) {
    console.error(`${label}:`, error);
    return `An error occurred: ${error.message}`;
  } else {
    console.error(`${label}:`, error);
    return `An error occurred: Unknown error`;
  }
}
