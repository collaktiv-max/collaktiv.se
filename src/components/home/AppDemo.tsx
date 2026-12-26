"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  Bus,
  Check,
  ChevronRight,
  Clock,
  Flame,
  Gift,
  House,
  Mail,
  Plus,
  Ticket,
  Trophy,
} from "lucide-react";

// Appens startskärm, byggd i kod efter en skärmbild från appen och
// animerad i en loop: en biljett registreras, poängen räknas upp, målet
// nås och streaken växer. Ritas i appens egna mått (393 pt bred, som en
// iPhone) och skalas ned till telefonen i hero.

const W = 393;
const H = 678;

const START_POINTS = 16;
const ADDED_POINTS = 40;
const GOAL_POINTS = 50; // 16 + 34 kvar, som i skärmbilden

// Tidslinjen, i millisekunder från loopens start.
const STEPS = [
  { at: 1400, phase: 1 }, // fingret trycker på knappen
  { at: 1800, phase: 2 }, // biljetten godkänns, poängen räknas upp
  { at: 3600, phase: 3 }, // streaken växer
  { at: 5200, phase: 4 }, // aviseringen försvinner
  { at: 8200, phase: 5 }, // skärmen tonar ut
] as const;
const LOOP_MS = 8800;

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

export function AppDemo({ width = 266 }: { width?: number }) {
  const scale = width / W;
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState(0);
  const [points, setPoints] = useState(START_POINTS);

  // Kör bara animationen när telefonen syns på skärmen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Tidslinjen. Vid minskad rörelse körs ingen animation (slutläget visas).
  useEffect(() => {
    if (reduced || !visible) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const run = () => {
      setPhase(0);
      setPoints(START_POINTS);
      timers = STEPS.map((s) => setTimeout(() => setPhase(s.phase), s.at));
      timers.push(setTimeout(run, LOOP_MS));
    };
    timers.push(setTimeout(run, 0));
    return () => timers.forEach(clearTimeout);
  }, [visible, reduced]);

  // Poängen räknas upp när biljetten har godkänts.
  useEffect(() => {
    if (phase !== 2 || reduced) return;
    const from = START_POINTS;
    const to = START_POINTS + ADDED_POINTS;
    const duration = 1100;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPoints(Math.round(from + (to - from) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, reduced]);

  // Vid minskad rörelse visas slutläget direkt.
  const shownPhase = reduced ? 3 : phase;
  const shownPoints = reduced ? START_POINTS + ADDED_POINTS : points;

  const reachedGoal = shownPoints >= GOAL_POINTS;
  const goalProgress = Math.min(1, shownPoints / GOAL_POINTS);
  const streak = shownPhase >= 3 ? 2 : 1;
  const pressed = shownPhase === 1;
  const toast = !reduced && shownPhase >= 2 && shownPhase < 4;
  const fading = shownPhase === 5;

  return (
    <div
      ref={ref}
      className="overflow-hidden rounded-[36px] bg-white"
      style={{ width, height: H * scale }}
    >
      <div
        className="relative origin-top-left font-[family-name:var(--font-montserrat)] text-[#0f2a1f] transition-opacity duration-500"
        style={{ width: W, height: H, transform: `scale(${scale})`, opacity: fading ? 0 : 1 }}
      >
        {/* Toppen: streak, inkorg och profil */}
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

        {/* Poängen */}
        <p className="absolute inset-x-0 top-[68px] text-center text-[14px] font-bold text-[#5b6b64]">
          Dina resepoäng
        </p>
        <p
          className={`absolute inset-x-0 top-[86px] text-center text-[58px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-[#2e6a4c] transition-transform duration-300 ${
            shownPhase === 2 ? "scale-110" : "scale-100"
          }`}
        >
          {shownPoints}
        </p>
        <div className="absolute left-1/2 top-[153px] flex h-[43px] -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#f0f6f2] pl-1.5 pr-4">
          <span className="grid h-[29px] w-[29px] place-items-center rounded-full bg-[#8fd34f]">
            <Bus className="h-[15px] w-[15px] text-[#0f2a1f]" strokeWidth={2.4} />
          </span>
          <span className="text-[13.5px] font-extrabold text-[#2e6a4c]">Nivå 2 · Resenären</span>
        </div>

        {/* Målet */}
        <div className="absolute left-[58px] top-[212px] h-[6px] w-[277px] overflow-hidden rounded-full bg-[#e7eeea]">
          <div
            className="h-full rounded-full bg-[#2e6a4c] transition-[width] duration-1000 ease-out"
            style={{ width: `${goalProgress * 100}%` }}
          />
        </div>
        <p className="absolute inset-x-0 top-[228px] text-center text-[12.5px] font-semibold text-[#5b6b64]">
          {reachedGoal ? (
            <>
              <span className="font-extrabold text-[#2e6a4c]">Mål uppnått: </span>
              <span className="font-extrabold text-[#0f2a1f]">Gratis Pizza</span>
            </>
          ) : (
            <>
              {GOAL_POINTS - shownPoints} p kvar till ditt mål:{" "}
              <span className="font-extrabold text-[#0f2a1f]">Gratis Pizza</span>
            </>
          )}
        </p>

        <div className="absolute left-1/2 top-[257px] flex h-[43px] -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#a3d65f] px-[15px]">
          <Clock className="h-[15px] w-[15px]" strokeWidth={2.4} />
          <span className="text-[13px] font-extrabold">4 biljetter väntar på kontroll · 0 p</span>
        </div>

        {/* Registrera biljett */}
        <div
          className={`absolute left-5 top-[328px] flex h-[55px] w-[353px] items-center justify-center gap-3 rounded-[18px] bg-[#33694d] text-white shadow-[0_10px_22px_-10px_rgba(15,42,31,0.6)] transition-transform duration-150 ${
            pressed ? "scale-[0.96]" : "scale-100"
          }`}
        >
          <Plus className="h-[20px] w-[20px]" strokeWidth={2.6} />
          <span className="text-[15.5px] font-bold">Registrera biljett</span>
          {/* Fingertryck */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40 transition-all duration-500 ${
              pressed ? "scale-100 opacity-100" : "scale-[2.2] opacity-0"
            }`}
          />
        </div>

        {/* Streak */}
        <div className="absolute left-5 top-[411px] h-[200px] w-[353px] rounded-[22px] border-[1.5px] border-[#dfe9e4] bg-white">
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

        {/* Menyn längst ned */}
        <div className="absolute inset-x-0 bottom-0 grid h-[72px] grid-cols-4 border-t border-[#e7eeea] bg-white px-2 pt-2">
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

        {/* Avisering när biljetten har godkänts */}
        <div
          className={`absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#0f2a1f] py-2.5 pl-2.5 pr-5 text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.6)] transition-all duration-500 ${
            toast ? "translate-y-0 opacity-100" : "-translate-y-16 opacity-0"
          }`}
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#8fd34f]">
            <Check className="h-4 w-4 text-[#0f2a1f]" strokeWidth={3.2} />
          </span>
          <span className="text-[14px] font-bold">Biljett godkänd</span>
          <span className="text-[14px] font-extrabold text-[#8fd34f]">+{ADDED_POINTS} p</span>
        </div>
      </div>
    </div>
  );
}
