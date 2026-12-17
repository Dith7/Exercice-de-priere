import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { sendBirthdayGreetings, sendCatchUpReminder, sendDailyReminder, sendFormationReminder, sendMeetingReminder, sendRoundReminder } from "@/lib/reminders";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

// POST /api/cron/rappels (matin), ?moment=soir, ou ?moment=formation (ouverture d'une formation, le matin)
// ou ?moment=formation-relance (même formation, le soir, pour ceux qui ne l'ont pas lue)
// ou ?moment=rattrapage (le dimanche, pour ceux qui ont des jours en retard)
// ou ?moment=manche (le premier jour d'une manche, le résultat de la précédente)
// ou ?moment=anniversaire (le matin, à ceux qui fêtent leur anniversaire)
// Le rappel du soir envoie aussi, la veille de la rencontre « Viens ! », un rappel aux inscrits.
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  const provided = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (!secret || !timingSafeEqual(sha256(provided), sha256(secret))) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const moment = new URL(request.url).searchParams.get("moment") ?? "matin";
  if (moment === "formation") return NextResponse.json(await sendFormationReminder("annonce"));
  if (moment === "formation-relance") return NextResponse.json(await sendFormationReminder("relance"));
  if (moment === "rattrapage") return NextResponse.json(await sendCatchUpReminder());
  if (moment === "manche") return NextResponse.json(await sendRoundReminder());
  if (moment === "anniversaire") return NextResponse.json(await sendBirthdayGreetings());
  if (moment !== "matin" && moment !== "soir") {
    return NextResponse.json({ error: "Moment inconnu" }, { status: 400 });
  }
  if (moment === "soir") return NextResponse.json({ ...(await sendDailyReminder("soir")), rencontre: await sendMeetingReminder() });
  return NextResponse.json(await sendDailyReminder(moment));
}
