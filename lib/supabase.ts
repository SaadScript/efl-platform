// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side client with elevated privileges (API routes only)
export function createServiceClient() {
  return createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY!);
}

export async function logError(
  errorType: string,
  message: string,
  context?: object,
  stack?: string
) {
  try {
    await supabase.from('error_logs').insert({
      error_type: errorType,
      error_message: message,
      stack_trace: stack,
      context,
    });
  } catch {
    // Network failure: write to local storage as fallback (spec requirement)
    if (typeof window !== 'undefined') {
      const key = `efl_error_${Date.now()}`;
      const payload = JSON.stringify({ errorType, message, context, stack, ts: new Date().toISOString() });
      try { localStorage.setItem(key, payload); } catch { /* storage full */ }
    }
  }
}
