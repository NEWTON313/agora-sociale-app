// Décide si une PR de la routine de données peut être fusionnée sans relecture.
// Usage : node evaluer-maj-donnees.js <fichier-json-lignes> <nom-de-branche>
// Sortie 0 = acceptée, 1 = à relire à la main (la raison est affichée).
// Ce script ne lit que les métadonnées et le diff de la PR : il ne l'exécute jamais.
const fs = require("fs");

const [, , fichier, branche] = process.argv;

function refuser(raison) {
  console.log("REFUSÉ : " + raison);
  process.exit(1);
}

const fichiers = fs
  .readFileSync(fichier, "utf8")
  .split("\n")
  .filter((l) => l.trim() !== "")
  .map((l) => JSON.parse(l));

if (!branche || !branche.startsWith("maj-donnees-")) {
  refuser("la branche n'est pas une mise à jour de la routine de données");
}
if (fichiers.length !== 1 || fichiers[0].filename !== "lib/data.ts") {
  refuser(
    "seul lib/data.ts peut être fusionné sans relecture (fichiers modifiés : " +
      fichiers.map((f) => f.filename).join(", ") +
      ")"
  );
}

const patch = fichiers[0].patch || "";
if (patch === "") refuser("diff illisible");

const ajouts = [];
const suppressions = [];
for (const ligne of patch.split("\n")) {
  if (ligne.startsWith("+++") || ligne.startsWith("---")) continue;
  if (ligne.startsWith("+")) ajouts.push(ligne.slice(1));
  else if (ligne.startsWith("-")) suppressions.push(ligne.slice(1));
}

// Suppressions autorisées : la date de mise à jour, les commentaires, les lignes vides
// et le texte de l'avis (qui change à chaque mise à jour). Toute autre suppression
// (candidat retiré, mesure modifiée, score changé) demande une relecture humaine.
const suppressionAutorisee = (t) =>
  /^\s*dateMaj:/.test(t) ||
  /^\s*\/\//.test(t) ||
  /^\s*$/.test(t) ||
  /^\s*"Tous les candidats officiellement déclarés/.test(t);

const interdites = suppressions.filter((t) => !suppressionAutorisee(t));
if (interdites.length > 0) {
  refuser(
    "suppression ou modification de contenu existant (" +
      interdites.length +
      " ligne(s)), par exemple : " +
      interdites[0].trim().slice(0, 90)
  );
}

// Chaque mesure ajoutée doit avoir un titre, une source et un niveau de confiance.
const compter = (re) => ajouts.filter((t) => re.test(t)).length;
const mesures = compter(/^\s*titre:/);
if (mesures !== compter(/^\s*sourceOfficielle:/) || mesures !== compter(/^\s*niveauConfiance:/)) {
  refuser("une mesure ajoutée n'a pas de titre, de source ou de niveau de confiance complet");
}

console.log(
  "ACCEPTÉ : " +
    ajouts.length +
    " ligne(s) ajoutée(s), " +
    mesures +
    " mesure(s) sourcée(s), aucun contenu existant supprimé."
);
process.exit(0);
