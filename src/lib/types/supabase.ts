// In src/lib/types/supabase.ts

// This generic type describes the shape of a Supabase query response.
export type PostgrestResponse<T> = {
  data: T | null;
  error: { message: string; code: string } | null;
};

// This is a generic query builder that is also a Promise ("thenable").
// This is the key to solving the error.
export interface SupabaseQueryBuilder<T> extends Promise<PostgrestResponse<T[]>> {
  select: (fields: string) => SupabaseQueryBuilder<T>;
  in: <K extends keyof T>(column: K, values: (T[K])[]) => SupabaseQueryBuilder<T>;
  // Add any other methods you need for your stubs
}

// This is the one, true stub for the Supabase client.
export interface SupabaseClientStub {
  from: <T>(table: string) => SupabaseQueryBuilder<T>;
}