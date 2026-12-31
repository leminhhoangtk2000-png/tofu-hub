import { createClient } from "@supabase/supabase-js";
export const auth = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ? createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )
  : null;
export async function headers(): Promise<Record<string, string>> {
  const token = (await auth?.auth.getSession())?.data?.session?.access_token;
  return token ? { Authorization: "Bearer " + token } : {};
}
