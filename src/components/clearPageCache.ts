/** Les pages gardées hors connexion sont personnelles : on les efface quand le compte change sur ce téléphone. */
export async function clearPageCache(): Promise<void> {
  if (!("caches" in window)) return;
  try {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith("ep-pages-")).map((name) => caches.delete(name)));
  } catch {
    // Le cache n'est qu'un confort : son échec ne doit pas bloquer la connexion ou la déconnexion.
  }
}
