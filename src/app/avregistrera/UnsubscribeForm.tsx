"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { unsubscribe } from "./actions";

export function UnsubscribeForm({ email, token }: { email: string; token: string }) {
  const [state, action, pending] = useActionState(unsubscribe, null);

  if (state === "done") {
    return (
      <p role="status" className="font-bold text-[var(--color-brand-ink)]">
        Klart! {email} är borttagen från väntelistan och får inga fler mail från oss.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="e" value={email} />
      <input type="hidden" name="t" value={token} />
      <p>
        Vill du att vi tar bort <strong className="text-[var(--color-brand-ink)]">{email}</strong>{" "}
        från väntelistan? Du får då inga fler mail från oss.
      </p>
      {state === "invalid" && (
        <p role="alert" className="text-sm font-semibold text-red-700">
          Länken fungerar inte. Mejla oss så hjälper vi dig.
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Tar bort…" : "Ja, avregistrera mig"}
      </Button>
    </form>
  );
}
