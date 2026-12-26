"use client";

import { useId, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PILOT_REGION, PORTAL_URL } from "@/lib/config";
import { REGIONS } from "@/lib/regions";

// Lanseringsdatum som visas i etiketten ovanför rubriken.
const LAUNCH_DATE = "10 februari";

type Status = "idle" | "sending" | "done" | "error";

const checks = ["Gratis, alltid", "Hållbart", "Bli belönad"];

const fieldClass =
  "w-full rounded-[14px] border-[1.5px] border-[var(--color-brand-border)] bg-white px-3.5 py-3 text-[15px] font-semibold outline-none transition focus:border-[var(--color-brand-primary)] focus:ring-[3px] focus:ring-[var(--color-brand-primary)]/15";

function WaitlistForm() {
  const [region, setRegion] = useState<string>(PILOT_REGION);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const uid = useId();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/regionintresse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ region, email }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Något gick fel. Försök igen.");
      }
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Något gick fel. Försök igen.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div
        role="status"
        className="mx-auto mt-6 flex max-w-[520px] lg:max-w-none items-start gap-3 rounded-3xl border border-[var(--color-brand-border)] bg-white p-5 text-left shadow-[0_16px_40px_-24px_rgba(15,42,31,0.4)] lg:mx-0 lg:mt-7"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--color-brand-primary)] text-white">
          <Check className="h-5 w-5" strokeWidth={3} />
        </span>
        <div>
          <p className="text-[15px] font-extrabold">Klart, du står i kön!</p>
          <p className="mt-0.5 text-sm font-semibold text-[var(--color-brand-muted)]">
            Vi hör av oss när Collaktiv startar i {region}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-6 max-w-[520px] lg:max-w-none rounded-3xl border border-[var(--color-brand-border)] bg-white p-4 text-left shadow-[0_16px_40px_-24px_rgba(15,42,31,0.4)] sm:p-5 lg:mx-0 lg:mt-7"
    >
      <p className="text-[15px] font-extrabold">Få besked när appen startar där du bor</p>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-[170px_1fr]">
        <label htmlFor={`${uid}-region`} className="sr-only">
          Region
        </label>
        <select
          id={`${uid}-region`}
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className={fieldClass}
        >
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <label htmlFor={`${uid}-email`} className="sr-only">
          E-post
        </label>
        <input
          id={`${uid}-email`}
          type="email"
          required
          autoComplete="email"
          placeholder="din@epost.se"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={fieldClass}
        />
      </div>
      {error && (
        <p role="alert" className="mt-2.5 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="group mt-2.5 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[var(--color-brand-primary)] px-6 py-3.5 text-base font-bold text-white transition hover:bg-[var(--color-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-brand-accent)] disabled:opacity-70"
      >
        {status === "sending" ? "Skickar…" : "Ställ mig i kön"}
        <ArrowRight className="h-[18px] w-[18px] transition group-hover:translate-x-1" />
      </button>
      <p className="mt-2.5 text-center text-[12.5px] font-semibold text-[var(--color-brand-muted)]">
        Vi mejlar bara när vi startar.{" "}
        <Link href="/integritetspolicy" className="underline underline-offset-2">
          Integritetspolicy
        </Link>
      </p>
    </form>
  );
}

function BusinessCard() {
  const cta = (
    <>
      Läs mer
      <ArrowRight className="h-[18px] w-[18px] transition group-hover:translate-x-1" />
    </>
  );
  const ctaClass =
    "group inline-flex items-center justify-center gap-2.5 rounded-full bg-[var(--color-brand-primary)] px-6 py-3.5 text-base font-bold text-white transition hover:bg-[var(--color-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-brand-accent)]";

  return (
    <div className="mx-auto grid max-w-[858px] lg:mx-0 lg:max-w-[958px] items-center gap-5 rounded-[20px] border-2 border-[var(--color-brand-primary)] bg-[var(--color-brand-secondary)] p-[22px] md:grid-cols-[1fr_auto] md:gap-8 md:rounded-3xl md:px-8 md:py-7">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-brand-primary)]/10 py-1 pl-1 pr-2.5 text-[11.5px] font-extrabold uppercase tracking-[0.08em] text-[var(--color-brand-primary)]">
          <span className="h-[13px] w-[13px] rounded-full bg-[var(--color-brand-primary)] shadow-[inset_0_0_0_3.5px_var(--color-brand-secondary)]" />
          För företag
        </span>
        <h2 className="mt-3 text-2xl font-extrabold leading-[1.08] tracking-tight text-balance md:text-[30px]">
          Gör resenärer till era{" "}
          <span className="text-[var(--color-brand-primary)]">nya stamkunder</span>
        </h2>
        <p className="mt-2 max-w-[48ch] text-[14.5px] font-semibold leading-relaxed text-[var(--color-brand-muted)] md:text-[15.5px]">
          Nå tusentals lokala resenärer! Lägg upp ett erbjudande, få nya kunder in i butiken, med
          ständig synlighet och tydlig statistik.
        </p>
      </div>
      <div className="flex flex-col gap-3 md:min-w-[200px]">
        {PORTAL_URL ? (
          <a href={PORTAL_URL} className={ctaClass}>
            {cta}
          </a>
        ) : (
          <Link href="/kontakt" className={ctaClass}>
            {cta}
          </Link>
        )}
        <div className="flex items-center justify-between border-t-2 border-dashed border-[var(--color-brand-primary)]/30 pt-3 text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-brand-muted)]">
          <span>Kom igång</span>
          <b className="font-extrabold text-[var(--color-brand-primary)]">Gratis</b>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-[var(--color-brand-secondary)] to-white">
        <Container className="grid items-center gap-12 pb-8 pt-8 sm:pt-14 lg:grid-cols-[minmax(0,620px)_290px] lg:justify-start lg:gap-12 lg:pb-12 lg:pt-16">
          <div className="animate-slide-up text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--color-brand-primary)] bg-white py-1 pl-1.5 pr-3.5 text-[11.5px] font-extrabold uppercase tracking-[0.08em] text-[var(--color-brand-primary)] sm:text-xs">
              <span className="h-3.5 w-3.5 rounded-full bg-[var(--color-brand-primary)] shadow-[inset_0_0_0_4px_white]" />
              Lanseras i {PILOT_REGION} {LAUNCH_DATE}
            </span>
            <h1 className="mt-4 text-[2.15rem] font-extrabold leading-[1.04] tracking-[-0.035em] text-balance sm:text-5xl lg:text-[3.5rem]">
              Bli belönad för ditt{" "}
              <span className="text-[var(--color-brand-primary)]">hållbara&nbsp;val</span>
            </h1>
            <p className="mx-auto mt-3 max-w-[46ch] text-[15.5px] font-semibold leading-relaxed text-[var(--color-brand-muted)] sm:mt-4 sm:text-lg lg:mx-0">
              Få poäng varje gång du åker kollektivt och byt dem mot rabatter hos lokala företag.
              Helt gratis.
            </p>

            <WaitlistForm />

            <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-sm font-bold lg:mt-5 lg:justify-start">
              {checks.map((c) => (
                <li key={c} className="inline-flex items-center gap-1.5">
                  <Check
                    className="h-[18px] w-[18px] text-[var(--color-brand-primary)]"
                    strokeWidth={3}
                  />
                  {c}
                </li>
              ))}
            </ul>
          </div>

          {/* Appen i en telefon – bara på dator, på mobil tar den för stor plats. */}
          <div className="relative hidden justify-center lg:flex" aria-hidden="true">
            <div className="absolute inset-[6%_2%] rounded-full bg-[radial-gradient(circle,rgba(143,211,79,0.35),transparent_65%)]" />
            <div className="relative w-[290px] rounded-[46px] bg-[var(--color-brand-ink)] p-3 shadow-[0_30px_60px_-25px_rgba(15,42,31,0.6)]">
              <Image
                src="/app-hem.jpg"
                alt=""
                width={1179}
                height={2034}
                sizes="266px"
                priority
                className="h-auto w-full rounded-[36px]"
              />
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white pb-10 sm:pb-14">
        <Container>
          <BusinessCard />
        </Container>
      </section>
    </>
  );
}
