// The suite wipes every habit row it can reach, so only this project may run it.
// Committed on purpose: a ref is public, and a per-machine setting could be wrong.
// This is gamify-life-test. Null refuses every project.
export const testProjectRef: string | null = "wplobvsdgqpookapebnu";

export function assertTestProject(
  supabaseUrl: string | undefined,
  allowedRef: string | null = testProjectRef,
) {
  if (!allowedRef) {
    throw new Error(
      "E2E refused: no test project is set in e2e/test-project-guard.ts.",
    );
  }

  const allowedOrigin = `https://${allowedRef}.supabase.co`;
  const configuredOrigin =
    supabaseUrl && URL.canParse(supabaseUrl) ? new URL(supabaseUrl).origin : null;

  if (configuredOrigin !== allowedOrigin) {
    throw new Error(
      `E2E refused: this suite deletes habits, so it only runs against ${allowedOrigin}. ` +
        `NEXT_PUBLIC_SUPABASE_URL points at ${configuredOrigin ?? "nothing valid"}. Nothing was touched.`,
    );
  }
}
