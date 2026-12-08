"use server";

import { deleteRegionInterestByEmail } from "@/lib/region-interest-db";
import { verifyUnsubscribe } from "@/lib/unsubscribe";

export async function unsubscribe(_prev: string | null, formData: FormData): Promise<string> {
  const email = formData.get("e");
  if (!verifyUnsubscribe(email, formData.get("t"))) return "invalid";
  await deleteRegionInterestByEmail(email);
  return "done";
}
