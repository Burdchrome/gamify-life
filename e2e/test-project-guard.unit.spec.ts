import { expect, test } from "@playwright/test";
import { createSignedInSupabaseClient, testUserAccount } from "./helpers";
import { assertTestProject } from "./test-project-guard";

const testRef = "abcdefghijklmnopqrst";
const realProjectUrl = "https://zyxwvutsrqponmlkjihg.supabase.co";

test("allows the test project, with or without a trailing slash", () => {
  expect(() =>
    assertTestProject(`https://${testRef}.supabase.co`, testRef),
  ).not.toThrow();
  expect(() =>
    assertTestProject(`https://${testRef}.supabase.co/`, testRef),
  ).not.toThrow();
});

test("refuses any other project", () => {
  expect(() => assertTestProject(realProjectUrl, testRef)).toThrow(
    "E2E refused",
  );
});

test("refuses a URL that only contains the test ref", () => {
  for (const url of [
    `${realProjectUrl}/${testRef}`,
    `https://${testRef}.supabase.co.example.com`,
    `http://${testRef}.supabase.co`,
  ]) {
    expect(() => assertTestProject(url, testRef), url).toThrow("E2E refused");
  }
});

test("refuses a missing or broken URL", () => {
  for (const url of [undefined, "", "not a url"]) {
    expect(() => assertTestProject(url, testRef)).toThrow("E2E refused");
  }
});

test("refuses everything until a test project is set", () => {
  expect(() => assertTestProject(realProjectUrl, null)).toThrow("E2E refused");
});

test("the shared sign-in helper refuses before it contacts another project", async () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  process.env.NEXT_PUBLIC_SUPABASE_URL = realProjectUrl;
  try {
    await expect(createSignedInSupabaseClient(testUserAccount)).rejects.toThrow(
      "E2E refused",
    );
  } finally {
    if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
  }
});
