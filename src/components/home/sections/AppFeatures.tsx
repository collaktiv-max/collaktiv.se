import { Camera, Flame, Leaf, ShoppingBag, type LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { AnimatedPhone } from "../AppDemo";
import { Reveal } from "../Reveal";
import { Eyebrow, SectionTitle } from "./shared";

const features: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Flame,
    title: "Streaks & uppdrag",
    text: "Håll igång din streak, lös dagliga uppdrag och klättra i nivåer.",
  },
  {
    icon: Camera,
    title: "Registrera på sekunder",
    text: "Fota biljetten eller knappa in biljettnumret direkt i appen – snabbt och smidigt.",
  },
  {
    icon: ShoppingBag,
    title: "Belöningsbutiken",
    text: "Exklusiva rabatter och förmåner hos lokala favoriter i Gävleborg – restauranger, kaféer, butiker och gym.",
  },
  {
    icon: Leaf,
    title: "Se din klimatnytta",
    text: "Se svart på vitt hur mycket CO₂ du sparar jämfört med bil och tävla mot vänner på topplistorna.",
  },
];

// Appens funktioner. På mobil visas den animerade appen här (i hero syns
// den bara på dator), på dator bara funktionerna.
export function AppFeatures() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Mer än bara rabatter</Eyebrow>
          <SectionTitle>
            Gör det hållbara resandet till en{" "}
            <span className="text-[var(--color-brand-primary)]">vana</span>
          </SectionTitle>
        </Reveal>

        <Reveal className="mt-10 flex lg:hidden">
          <AnimatedPhone className="mx-auto flex" />
        </Reveal>

        <div className="mx-auto mt-10 grid max-w-xl gap-3 sm:mt-12 sm:gap-4 lg:max-w-none lg:grid-cols-4 lg:gap-5">
          {features.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 80}>
              <article className="flex h-full gap-4 rounded-[1.5rem] bg-[var(--color-brand-secondary)] p-5 lg:flex-col lg:gap-0 lg:p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-primary)] text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-[1.1rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-xl">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-[14px] font-medium leading-relaxed text-[var(--color-brand-muted)] lg:mt-2 lg:text-[15px]">
                    {text}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
