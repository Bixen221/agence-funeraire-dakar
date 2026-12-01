// Lecture et écriture des fichiers de contenu dans le dépôt GitHub.
// Netlify republie le site à chaque commit sur la branche.
const API = process.env.GITHUB_API_URL || "https://api.github.com";
const REPO = process.env.GITHUB_REPO || "Bixen221/agence-funeraire-dakar";
const BRANCH = process.env.GITHUB_BRANCH || "main";

function entetes() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN manquant");
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "agence-funeraire-dakar-admin",
  };
}

export async function lireFichier(chemin: string): Promise<{ data: unknown; sha: string }> {
  const r = await fetch(`${API}/repos/${REPO}/contents/${chemin}?ref=${BRANCH}`, { headers: entetes(), cache: "no-store" });
  if (!r.ok) throw new Error(`GitHub lecture ${chemin} : ${r.status}`);
  const j = await r.json();
  const texte = Buffer.from(j.content, "base64").toString("utf8");
  return { data: JSON.parse(texte), sha: j.sha };
}

export class ConflitError extends Error {}

export async function ecrireFichier(chemin: string, data: unknown, sha: string, message: string) {
  const contenu = JSON.stringify(data, null, 2) + "\n";
  const r = await fetch(`${API}/repos/${REPO}/contents/${chemin}`, {
    method: "PUT",
    headers: { ...entetes(), "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      content: Buffer.from(contenu, "utf8").toString("base64"),
      sha,
      branch: BRANCH,
      committer: { name: "Espace admin du site", email: "agencefunerairedakar@gmail.com" },
    }),
  });
  if (r.status === 409 || r.status === 422) throw new ConflitError("Le fichier a changé entre-temps");
  if (!r.ok) throw new Error(`GitHub écriture ${chemin} : ${r.status}`);
  const j = await r.json();
  return j.content.sha as string;
}
