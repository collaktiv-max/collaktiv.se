import type { Metadata } from "next";
import { SimplePage } from "@/components/home/SimplePage";
import { CONTACT_EMAIL } from "@/lib/config";
import { verifyUnsubscribe } from "@/lib/unsubscribe";
import { UnsubscribeForm } from "./UnsubscribeForm";

export const metadata: Metadata = {
  title: "Avregistrera – Collaktiv",
  robots: { index: false },
};

// Länken i mailen leder hit. Själva borttagningen kräver ett klick, så att
// mailprogram som förhandsgranskar länkar inte avregistrerar någon av misstag.
export default async function UnsubscribePage({ searchParams }: PageProps<"/avregistrera">) {
  const { e, t } = await searchParams;
  const valid = verifyUnsubscribe(e, t);

  return (
    <SimplePage title="Avregistrera">
      {valid ? (
        <UnsubscribeForm email={e as string} token={t as string} />
      ) : (
        <p>
          Länken fungerar inte. Mejla{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-bold text-[var(--color-brand-primary)] underline underline-offset-2"
          >
            {CONTACT_EMAIL}
          </a>{" "}
          så tar vi bort dig.
        </p>
      )}
    </SimplePage>
  );
}
