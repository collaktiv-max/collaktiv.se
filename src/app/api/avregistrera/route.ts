import { deleteRegionInterestByEmail } from "@/lib/region-interest-db";
import { verifyUnsubscribe } from "@/lib/unsubscribe";

// Avregistrering med ett klick direkt från mailprogrammet
// (List-Unsubscribe-Post, som Gmail och Apple Mail använder).
export async function POST(request: Request) {
  const url = new URL(request.url);
  const email = url.searchParams.get("e");
  if (!verifyUnsubscribe(email, url.searchParams.get("t"))) {
    return new Response("Ogiltig länk.", { status: 400 });
  }
  await deleteRegionInterestByEmail(email);
  return new Response("Avregistrerad.", { status: 200 });
}
