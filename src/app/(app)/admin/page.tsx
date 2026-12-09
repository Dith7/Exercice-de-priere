import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminUnlockForm } from "@/components/AdminPanel";
import { hasAdminAccess, isAdminPseudo, requireMember } from "@/lib/session";
import { AdminContent, TABS, type TabId } from "./AdminContent";

export const metadata: Metadata = { title: "Organisateur · Exercice de Prière", robots: { index: false } };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ onglet?: string; filtre?: string }> }) {
  const { onglet: requested, filtre } = await searchParams;
  const tab: TabId = TABS.find((item) => item.id === requested)?.id ?? "bilan";
  const member = await requireMember();
  if (!isAdminPseudo(member.pseudo)) redirect("/");

  if (!(await hasAdminAccess(member.id))) {
    return (
      <main className="page">
        <h1 className="titre-page">Espace organisateur</h1>
        <AdminUnlockForm />
      </main>
    );
  }

  return <AdminContent tab={tab} filter={filtre} />;
}
