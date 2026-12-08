import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SimplePage } from "@/components/home/SimplePage";
import { COMPANY_NAME, COMPANY_ORG_NUMBER, CONTACT_EMAIL } from "@/lib/config";

export const metadata: Metadata = {
  title: "Integritetspolicy – Collaktiv",
  description: "Hur Collaktiv hanterar dina personuppgifter på collaktiv.se.",
};

// Ändra datumet när policyn ändras.
const UPDATED = "8 december 2026";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pt-6">
      <h2 className="text-xl font-extrabold text-[var(--color-brand-ink)] sm:text-2xl">{title}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}

const linkClass = "font-bold text-[var(--color-brand-primary)] underline underline-offset-2";

const mail = (
  <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
    {CONTACT_EMAIL}
  </a>
);

export default function IntegritetspolicyPage() {
  return (
    <SimplePage title="Integritetspolicy">
      <p className="text-sm font-semibold">Senast uppdaterad {UPDATED}</p>
      <p>
        Här berättar vi vilka personuppgifter vi samlar in på collaktiv.se, varför vi gör det och
        vilka rättigheter du har. Policyn gäller webbplatsen och väntelistan, inte Collaktiv-appen
        eller partnerportalen.
      </p>

      <Section title="Vem ansvarar för dina uppgifter?">
        <p>
          {COMPANY_NAME} (organisationsnummer {COMPANY_ORG_NUMBER}) är personuppgiftsansvarig. Har
          du frågor når du oss på {mail}.
        </p>
      </Section>

      <Section title="Vilka uppgifter samlar vi in?">
        <p>
          När du ställer dig i kö på collaktiv.se sparar vi din <strong>e-postadress</strong>, den{" "}
          <strong>region</strong> du väljer och när du anmälde dig. Vi frågar inte efter namn,
          telefonnummer eller andra uppgifter.
        </p>
        <p>
          Vår webbhotellsleverantör sparar också tekniska uppgifter, som IP-adress och webbläsare, i
          loggar under en kort tid för att sidan ska fungera och vara säker.
        </p>
      </Section>

      <Section title="Varför och med vilken rätt?">
        <p>
          Vi använder din e-postadress för att meddela dig när Collaktiv startar i din region och
          för att berätta om lanseringen. Vi skickar inte reklam eller erbjudanden om du inte
          särskilt har sagt ja till det.
        </p>
        <p>
          Vi behandlar uppgifterna med ditt <strong>samtycke</strong>, som du ger när du anmäler
          dig. Du kan när som helst ta tillbaka det genom att mejla oss eller använda länken för att
          avregistrera dig i våra mail. Då tar vi bort dig från väntelistan.
        </p>
      </Section>

      <Section title="Hur länge sparar vi uppgifterna?">
        <p>
          Så länge väntelistan behövs, men aldrig längre än 24 månader efter att du anmälde dig.
          Avregistrerar du dig tar vi bort uppgifterna direkt.
        </p>
      </Section>

      <Section title="Vem får tillgång till uppgifterna?">
        <p>
          Vi säljer aldrig dina uppgifter. Bara vi på Collaktiv kommer åt väntelistan. Vi använder
          leverantörer som lagrar uppgifterna åt oss och bara får använda dem för det:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>Vercel – driver webbplatsen</li>
          <li>Neon – databasen där väntelistan sparas</li>
          <li>Den mailtjänst vi använder när vi skickar mail till dig</li>
        </ul>
        <p>
          Leverantörerna kan behandla uppgifter utanför EU/EES, till exempel i USA. Då sker det med
          stöd av EU-kommissionens beslut om EU–US Data Privacy Framework eller EU:s
          standardavtalsklausuler.
        </p>
      </Section>

      <Section title="Cookies">
        <p>
          collaktiv.se använder inga cookies för besökare och ingen spårning eller statistik. Den
          enda cookien finns i vårt inloggade adminverktyg, och den är nödvändig för att
          inloggningen ska fungera.
        </p>
      </Section>

      <Section title="Dina rättigheter">
        <p>Enligt dataskyddsförordningen (GDPR) har du rätt att:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>få veta vilka uppgifter vi har om dig och få en kopia av dem</li>
          <li>få felaktiga uppgifter rättade</li>
          <li>få dina uppgifter raderade</li>
          <li>begränsa eller invända mot hur vi använder uppgifterna</li>
          <li>ta tillbaka ditt samtycke när som helst</li>
        </ul>
        <p>Mejla {mail} så hjälper vi dig, oftast inom några dagar och senast inom en månad.</p>
        <p>
          Tycker du att vi hanterar dina uppgifter fel kan du klaga hos Integritetsskyddsmyndigheten
          (IMY) på{" "}
          <a
            href="https://www.imy.se"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            imy.se
          </a>
          .
        </p>
      </Section>

      <Section title="Ändringar">
        <p>
          Om vi ändrar policyn uppdaterar vi datumet högst upp. Större ändringar berättar vi om via
          mail.
        </p>
      </Section>
    </SimplePage>
  );
}
