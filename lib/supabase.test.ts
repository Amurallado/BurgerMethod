import { expect, test } from "vitest";
import { supabase } from "./supabase";

test("supabase client is initialized", () => {
  expect(supabase).toBeDefined();
  expect(supabase.auth).toBeDefined();
});
