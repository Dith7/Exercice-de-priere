import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { hasAdminAccess, isAdminPseudo, requireMember } from "@/lib/session";
import { FlyerContent } from "./FlyerContent";

export const metadata: Metadata = { title: "Flyer d'anniversaire · Exercice de Prière", robots: { index: false } };

export default async function FlyerPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireMember();
  if (!isAdminPseudo(viewer.pseudo)) redirect("/");
  if (!(await hasAdminAccess(viewer.id))) redirect("/admin");

  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  return <FlyerContent id={id} />;
}
