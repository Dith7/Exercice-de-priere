/** La page du flyer d'anniversaire, une fois l'accès organisateur vérifié par la page. */
import { Unbounded } from "next/font/google";
import { notFound } from "next/navigation";
import { FlyerTool } from "@/components/FlyerTool";
import { defaultFlyer, flyerFirstName, nextBirthday } from "@/lib/birthdays";
import { getFlyerMember } from "@/lib/data";
import { isLocale } from "@/lib/i18n";
import { formatDayMonth, programToday } from "@/lib/program";

// Police des flyers seulement : elle n'est chargée que sur cette page.
const display = Unbounded({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-display", display: "swap" });

export async function FlyerContent({ id, base = "/admin" }: { id: number; base?: string }) {
  const member = await getFlyerMember(id);
  if (!member) notFound();

  const today = programToday();
  const birthday = nextBirthday(member.birthday, today);
  const defaults = defaultFlyer(member.id);

  return (
    <main className={`page ${display.variable}`}>
      <a className="lien-retour" href={`${base}?onglet=anniversaires`}>
        ← Anniversaires
      </a>
      <div>
        <h1 className="titre-page">Flyer pour {member.whatsappName ?? member.displayName}</h1>
        <p className="discret">
          {birthday ? `Anniversaire le ${formatDayMonth(birthday)}.` : "Date d'anniversaire non indiquée : choisissez-la plus bas."}
        </p>
      </div>
      <FlyerTool
        firstName={flyerFirstName(member.displayName, member.whatsappName)}
        date={birthday ?? today}
        locale={isLocale(member.locale) ? member.locale : "fr"}
        model={defaults.model}
        blessing={defaults.blessing}
      />
    </main>
  );
}
