"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import {
  Bus,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gift,
  House,
  Mail,
  Plus,
  Ticket,
  Trophy,
} from "lucide-react";

// Appen i hero, byggd i kod efter skärmbilder från appen och animerad i en
// loop som följer hur appen faktiskt fungerar:
//   1. Man trycker på "Registrera biljett" och skriver in biljetten.
//   2. Poängen för biljetten läggs till direkt och streaken växer.
//   3. Uppdraget "Registrera en biljett idag" blir klart och ger +5 p.
// Allt ritas i appens egna mått (393 pt bred, som en iPhone) och skalas ned
// till telefonen. Tillståndet räknas fram ur hur lång tid loopen har gått.

const W = 393;
const H = 678;
const TAB_H = 72;

const START_POINTS = 16;
const TICKET_POINTS = 40; // exempel på poäng för en biljett
const MISSION_POINTS = 5;
const GOAL_POINTS = 50; // 16 + 34 kvar, som i skärmbilden
const TICKET_NUMBER = "4821 0937 56";
const PRICE = "36";

// Tidslinjen i millisekunder från loopens start.
const T = {
  pressHome: 1200,
  formIn: 1500,
  typeNumber: 2100, // en siffra per 90 ms
  typePrice: 3500, // en siffra per 150 ms
  pressSubmit: 4100,
  formOut: 4400,
  toast1Out: 6200,
  scrollDown: 6400,
  mission: 7300,
  toast2Out: 9000,
  scrollUp: 9200,
  countUp: 9500,
  fade: 12000,
  loop: 12600,
};
const TICK = 50;
const SCROLL = 330;

const DAYS = ["M", "T", "O", "T", "F", "L", "S"];

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

const between = (t: number, from: number, to: number) => t >= from && t < to;

export function AppDemo({ width = 266 }: { width?: number }) {
  const scale = width / W;
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // Kör bara animationen när telefonen syns på skärmen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !visible) return;
    const id = setInterval(() => setElapsed((e) => (e + TICK) % T.loop), TICK);
    return () => clearInterval(id);
  }, [visible, reduced]);

  // Vid minskad rörelse visas slutläget utan animation.
  const t = reduced ? T.countUp + 2000 : elapsed;

  const pressHome = between(t, T.pressHome, T.formIn);
  const formOpen = between(t, T.formIn, T.formOut);
  const typedNumber = TICKET_NUMBER.slice(0, Math.max(0, Math.floor((t - T.typeNumber) / 90) + 1));
  const typedPrice = PRICE.slice(0, Math.max(0, Math.floor((t - T.typePrice) / 150) + 1));
  const activeField = t < T.typePrice - 100 ? 1 : 2;
  const canSubmit = typedNumber.length === TICKET_NUMBER.length && typedPrice === PRICE;
  const pressSubmit = between(t, T.pressSubmit, T.formOut);
  const registered = t >= T.formOut;
  const toast1 = !reduced && between(t, T.formOut + 100, T.toast1Out);
  const scrolled = between(t, T.scrollDown, T.scrollUp);
  const missionDone = t >= T.mission;
  const toast2 = !reduced && between(t, T.mission + 100, T.toast2Out);
  const fading = t >= T.fade;

  // Poängen räknas upp i två steg: först för biljetten, sedan för uppdraget.
  const ease = (from: number, ms: number) => {
    const p = Math.min(1, Math.max(0, (t - from) / ms));
    return 1 - Math.pow(1 - p, 3);
  };
  const points = Math.round(
    START_POINTS +
      TICKET_POINTS * ease(T.formOut + 300, 1000) +
      MISSION_POINTS * ease(T.countUp, 800),
  );
  const streak = registered ? 2 : 1;

  return (
    <div
      ref={ref}
      className="overflow-hidden rounded-[36px] bg-white"
      style={{ width, height: H * scale }}
    >
      <div
        className="relative origin-top-left overflow-hidden font-[family-name:var(--font-montserrat)] text-[#0f2a1f] transition-opacity duration-500"
        style={{ width: W, height: H, transform: `scale(${scale})`, opacity: fading ? 0 : 1 }}
      >
        {/* ---------- Startskärmen ---------- */}
        <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: H - TAB_H }}>
          <div
            className="relative transition-transform duration-[900ms] ease-in-out"
            style={{ height: 950, transform: `translateY(${scrolled ? -SCROLL : 0}px)` }}
          >
            <HomeTop points={points} streak={streak} pressHome={pressHome} />
            <StreakCard streak={streak} />
            <Missions done={missionDone} />
          </div>
        </div>

        <TabBar />

        {/* ---------- Skriv in biljetten ---------- */}
        <div
          className="absolute inset-0 bg-white transition-transform duration-[450ms] ease-out"
          style={{ transform: `translateX(${formOpen ? 0 : W}px)` }}
        >
          <TicketForm
            number={typedNumber}
            price={typedPrice}
            activeField={formOpen ? activeField : 0}
            canSubmit={canSubmit}
            pressed={pressSubmit}
          />
        </div>

        {/* ---------- Aviseringar ---------- */}
        <Toast show={toast1}>
          <span className="text-[14px] font-bold">Biljett registrerad</span>
          <span className="text-[14px] font-extrabold text-[#8fd34f]">+{TICKET_POINTS} p</span>
        </Toast>
        <Toast show={toast2}>
          <span className="text-[14px] font-bold">Uppdrag klart</span>
          <span className="text-[14px] font-extrabold text-[#8fd34f]">+{MISSION_POINTS} p</span>
        </Toast>
      </div>
    </div>
  );
}

function HomeTop({
  points,
  streak,
  pressHome,
}: {
  points: number;
  streak: number;
  pressHome: boolean;
}) {
  const goalProgress = Math.min(1, points / GOAL_POINTS);
  return (
    <>
      <div className="absolute left-5 top-5 flex h-[39px] items-center gap-2 rounded-full border-[1.5px] border-[#f6d6c2] bg-white px-[15px]">
        <Flame className="h-[18px] w-[18px] fill-[#f0803c] text-[#f0803c]" />
        <span
          key={streak}
          className="text-[15px] font-extrabold tabular-nums motion-safe:animate-[pop_0.4s_ease-out]"
        >
          {streak}
        </span>
      </div>
      <div className="absolute left-[289px] top-[30px]">
        <Mail className="h-[24px] w-[24px] text-[#2e6a4c]" strokeWidth={2} />
        <span className="absolute -right-2 -top-2 grid h-[17px] w-[17px] place-items-center rounded-full bg-[#e5484d] text-[10px] font-extrabold text-white">
          1
        </span>
      </div>
      <div className="absolute left-[332px] top-5 h-[39px] w-[39px] rounded-full border-[2.5px] border-[#8fd34f] bg-[#f2faf7]">
        <Image
          src="/colle.png"
          alt=""
          width={78}
          height={74}
          className="h-full w-full rounded-full object-cover object-top"
        />
        <span className="absolute -bottom-1 -right-1 grid h-[17px] w-[17px] place-items-center rounded-full bg-[#8fd34f]">
          <Bus className="h-[10px] w-[10px] text-[#0f2a1f]" strokeWidth={2.5} />
        </span>
      </div>

      <p className="absolute inset-x-0 top-[68px] text-center text-[14px] font-bold text-[#5b6b64]">
        Dina resepoäng
      </p>
      <p className="absolute inset-x-0 top-[86px] text-center text-[58px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-[#2e6a4c]">
        {points}
      </p>
      <div className="absolute left-1/2 top-[153px] flex h-[43px] -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#f0f6f2] pl-1.5 pr-4">
        <span className="grid h-[29px] w-[29px] place-items-center rounded-full bg-[#8fd34f]">
          <Bus className="h-[15px] w-[15px] text-[#0f2a1f]" strokeWidth={2.4} />
        </span>
        <span className="text-[13.5px] font-extrabold text-[#2e6a4c]">Nivå 2 · Resenären</span>
      </div>

      <div className="absolute left-[58px] top-[212px] h-[6px] w-[277px] overflow-hidden rounded-full bg-[#e7eeea]">
        <div
          className="h-full rounded-full bg-[#2e6a4c] transition-[width] duration-700 ease-out"
          style={{ width: `${goalProgress * 100}%` }}
        />
      </div>
      <p className="absolute inset-x-0 top-[228px] text-center text-[12.5px] font-semibold text-[#5b6b64]">
        {points >= GOAL_POINTS ? (
          <span className="font-extrabold text-[#2e6a4c]">Mål uppnått: </span>
        ) : (
          <>{GOAL_POINTS - points} p kvar till ditt mål: </>
        )}
        <span className="font-extrabold text-[#0f2a1f]">Gratis Pizza</span>
      </p>

      <div
        className={`absolute left-5 top-[278px] flex h-[55px] w-[353px] items-center justify-center gap-3 rounded-[18px] bg-[#33694d] text-white shadow-[0_10px_22px_-10px_rgba(15,42,31,0.6)] transition-transform duration-150 ${
          pressHome ? "scale-[0.96]" : "scale-100"
        }`}
      >
        <Plus className="h-[20px] w-[20px]" strokeWidth={2.6} />
        <span className="text-[15.5px] font-bold">Registrera biljett</span>
        <Tap show={pressHome} />
      </div>
    </>
  );
}

function StreakCard({ streak }: { streak: number }) {
  return (
    <div className="absolute left-5 top-[361px] h-[200px] w-[353px] rounded-[22px] border-[1.5px] border-[#dfe9e4] bg-white">
      <div className="absolute left-[22px] top-[36px] flex items-center gap-3">
        <Flame className="h-[22px] w-[22px] fill-[#f0803c] text-[#f0803c]" />
        <span className="text-[17px] font-extrabold">
          {streak} {streak === 1 ? "dag" : "dagar"} i rad
        </span>
      </div>
      <span className="absolute right-[22px] top-[38px] flex items-center gap-0.5 text-[13.5px] font-bold text-[#2e6a4c]">
        Visa <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
      </span>
      <div className="absolute left-[24px] right-[24px] top-[84px] grid grid-cols-7 justify-items-center gap-y-2">
        {DAYS.map((d, i) => (
          <span key={i} className="text-[11.5px] font-semibold text-[#5b6b64]">
            {d}
          </span>
        ))}
        {DAYS.map((_, i) => {
          const done = i === 5 || (i === 6 && streak === 2);
          return (
            <span
              key={`c${i}`}
              className={`grid h-[31px] w-[31px] place-items-center rounded-full border-[1.5px] transition-colors duration-300 ${
                done ? "border-[#2e6a4c] bg-[#2e6a4c]" : "border-[#dfe9e4] bg-white"
              }`}
            >
              {done && (
                <Check
                  className="h-[15px] w-[15px] text-white motion-safe:animate-[pop_0.4s_ease-out]"
                  strokeWidth={3}
                />
              )}
            </span>
          );
        })}
      </div>
      <div className="absolute left-[22px] right-[22px] top-[150px] h-[6px] overflow-hidden rounded-full bg-[#e7eeea]">
        <div
          className="h-full rounded-full bg-[#2e6a4c] transition-[width] duration-700 ease-out"
          style={{ width: `${(streak / 7) * 100}%` }}
        />
      </div>
      <p className="absolute left-[22px] top-[166px] text-[13px] font-medium text-[#5b6b64]">
        {7 - streak} dagar kvar till <b className="font-extrabold text-[#0f2a1f]">+15 p</b> ·
        längsta: 2
      </p>
    </div>
  );
}

function Missions({ done }: { done: boolean }) {
  const card =
    "absolute left-5 flex w-[353px] items-center gap-4 rounded-[22px] border-[1.5px] bg-white px-4 transition-colors duration-300";
  const icon =
    "grid h-[40px] w-[40px] shrink-0 place-items-center rounded-[13px] bg-[#f2faf7] text-[#2e6a4c]";
  const pillBase = "ml-auto shrink-0 rounded-full px-3 py-1.5 text-[13px] font-extrabold";
  const pill = `${pillBase} bg-[#a3d65f] text-[#0f2a1f]`;
  const eyebrow = "text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#2e6a4c]";

  return (
    <>
      <p className="absolute left-5 top-[590px] text-[20px] font-extrabold">Uppdrag</p>
      <span className="absolute right-5 top-[594px] flex items-center gap-0.5 text-[14px] font-bold text-[#2e6a4c]">
        Visa alla <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
      </span>

      <div
        className={`${card} top-[636px] h-[92px] ${done ? "border-[#8fd34f] bg-[#f6fbf2]" : "border-[#dfe9e4]"}`}
      >
        <span className={icon}>
          <Ticket className="h-[21px] w-[21px]" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <p className="text-[15.5px] font-extrabold leading-tight">Registrera en biljett idag</p>
          <p className="mt-1 text-[13px] font-medium text-[#5b6b64]">+5 poäng</p>
        </div>
        {done ? (
          <span
            className={`${pillBase} flex items-center gap-1 bg-[#2e6a4c] text-white motion-safe:animate-[pop_0.4s_ease-out]`}
          >
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
            Klar
          </span>
        ) : (
          <span className={pill}>+5 p</span>
        )}
      </div>

      <div className={`${card} top-[738px] h-[100px] border-[#dfe9e4]`}>
        <span className={icon}>
          <Ticket className="h-[21px] w-[21px]" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <p className={eyebrow}>Denna vecka</p>
          <p className="mt-0.5 text-[15.5px] font-extrabold leading-tight">
            Res 3 gånger denna vecka
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            <div className="h-[6px] w-[100px] overflow-hidden rounded-full bg-[#e7eeea]">
              <div
                className="h-full rounded-full bg-[#2e6a4c] transition-[width] duration-700 ease-out"
                style={{ width: done ? "33.3%" : "0%" }}
              />
            </div>
            <span className="text-[12.5px] font-semibold text-[#5b6b64]">{done ? 1 : 0}/3</span>
          </div>
        </div>
        <span className={pill}>+5 p</span>
      </div>

      <div className={`${card} top-[848px] h-[88px] border-[#dfe9e4]`}>
        <span className={icon}>
          <Gift className="h-[21px] w-[21px]" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <p className={eyebrow}>Denna vecka</p>
          <p className="mt-0.5 text-[15.5px] font-extrabold leading-tight">Lös in ett erbjudande</p>
          <p className="mt-0.5 text-[13px] font-medium text-[#5b6b64]">+5 poäng</p>
        </div>
        <span className={pill}>+5 p</span>
      </div>
    </>
  );
}

function TicketForm({
  number,
  price,
  activeField,
  canSubmit,
  pressed,
}: {
  number: string;
  price: string;
  activeField: number;
  canSubmit: boolean;
  pressed: boolean;
}) {
  const field =
    "absolute left-5 flex h-[50px] w-[353px] items-center rounded-[14px] border-[1.5px] px-4 text-[16px] font-medium transition-colors";
  const caret = <span className="ml-px inline-block h-[20px] w-[2px] animate-pulse bg-[#2e6a4c]" />;
  const label = "absolute left-5 text-[13.5px] font-extrabold";
  const help = "absolute left-5 right-5 text-[12.5px] font-medium text-[#5b6b64]";

  return (
    <>
      <div className="absolute left-4 top-[30px] flex items-center gap-3">
        <ChevronLeft className="h-[24px] w-[24px] text-[#2e6a4c]" strokeWidth={2.4} />
        <span className="text-[19px] font-extrabold">Skriv in biljetten</span>
      </div>
      <p className="absolute left-5 right-5 top-[78px] text-[14.5px] font-medium leading-relaxed text-[#5b6b64]">
        Fyll i uppgifterna från biljetten – bra om bilden inte går att läsa.
      </p>

      <p className={`${label} top-[168px]`}>Biljettnummer</p>
      <div
        className={`${field} top-[192px] ${activeField === 1 ? "border-[#2e6a4c]" : "border-[#9aa7a1]"}`}
      >
        {number ? (
          <span className="tabular-nums">{number}</span>
        ) : (
          activeField !== 1 && <span className="text-[#9aa7a1]">1234 5678 90</span>
        )}
        {activeField === 1 && caret}
      </div>
      <p className={`${help} top-[252px]`}>7–10 siffror. Står under QR-koden i X-trafik-appen.</p>

      <p className={`${label} top-[290px]`}>Pris</p>
      <div
        className={`${field} top-[314px] ${activeField === 2 ? "border-[#2e6a4c]" : "border-[#9aa7a1]"}`}
      >
        {price ? (
          <span className="tabular-nums">{price}</span>
        ) : (
          activeField !== 2 && <span className="text-[#9aa7a1]">36</span>
        )}
        {activeField === 2 && caret}
        <span className="ml-auto font-bold text-[#5b6b64]">kr</span>
      </div>
      <p className={`${help} top-[374px]`}>Det du betalade för biljetten, t.ex. 36 kr.</p>

      <div className="absolute inset-x-0 top-[592px] border-t border-[#e7eeea]" />
      <div
        className={`absolute left-5 top-[606px] grid h-[52px] w-[353px] place-items-center rounded-[16px] text-[16px] font-bold text-white transition duration-200 ${
          canSubmit ? "bg-[#33694d]" : "bg-[#94b3a3]"
        } ${pressed ? "scale-[0.96]" : "scale-100"}`}
      >
        Registrera biljett
        <Tap show={pressed} />
      </div>
    </>
  );
}

function TabBar() {
  return (
    <div
      className="absolute inset-x-0 bottom-0 grid grid-cols-4 border-t border-[#e7eeea] bg-white px-2 pt-2"
      style={{ height: TAB_H }}
    >
      {[
        { icon: House, label: "Hem", active: true },
        { icon: Ticket, label: "Biljetter" },
        { icon: Gift, label: "Erbjudanden" },
        { icon: Trophy, label: "Tävla" },
      ].map(({ icon: Icon, label, active }) => (
        <div key={label} className="flex flex-col items-center gap-1">
          <span
            className={`grid h-[30px] w-[54px] place-items-center rounded-full ${active ? "bg-[#eef5f1]" : ""}`}
          >
            <Icon
              className={`h-[20px] w-[20px] ${active ? "text-[#2e6a4c]" : "text-[#5b6b64]"}`}
              strokeWidth={2}
            />
          </span>
          <span
            className={`text-[11px] font-semibold ${active ? "text-[#2e6a4c]" : "text-[#5b6b64]"}`}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

// Fingertryck: en ljus ring som växer ut från mitten av knappen.
function Tap({ show }: { show: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 top-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40 transition-all duration-500 ${
        show ? "scale-100 opacity-100" : "scale-[2.2] opacity-0"
      }`}
    />
  );
}

function Toast({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div
      className={`absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#0f2a1f] py-2.5 pl-2.5 pr-5 text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.6)] transition-all duration-500 ${
        show ? "translate-y-0 opacity-100" : "-translate-y-16 opacity-0"
      }`}
    >
      <span className="grid h-7 w-7 place-items-center rounded-full bg-[#8fd34f]">
        <Check className="h-4 w-4 text-[#0f2a1f]" strokeWidth={3.2} />
      </span>
      {children}
    </div>
  );
}

// Den animerade appen i en telefonram med ett grönt sken bakom.
export function AnimatedPhone({ className = "" }: { className?: string }) {
  return (
    <div className={`relative justify-center ${className}`} aria-hidden="true">
      <div className="absolute inset-[6%_2%] rounded-full bg-[radial-gradient(circle,rgba(143,211,79,0.35),transparent_65%)]" />
      <div className="relative w-[290px] rounded-[46px] bg-[var(--color-brand-ink)] p-3 shadow-[0_30px_60px_-25px_rgba(15,42,31,0.6)]">
        <AppDemo width={266} />
      </div>
    </div>
  );
}
