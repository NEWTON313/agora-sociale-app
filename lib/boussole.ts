/**
 * MON CHOIX 2027 — Boussole des candidats (conception : docs/boussole-conception.md).
 * Chaque question oppose deux propositions symétriques (A / B). La proximité d'un candidat avec la personne
 * n'est calculée que sur les questions où sa position est DOCUMENTÉE ; une position non documentée est écartée,
 * jamais comptée comme un désaccord.
 */
import { CANDIDATS, type Candidat, type Theme } from "./data";
import { POSITIONS, niveauValidation, type Choix, type NiveauValidation, type TypeSource } from "./positions";
import { poidsThemesParDefaut, type NiveauPriorite, type PoidsThemes } from "./priorites";

export interface Question {
  id: number;
  theme: string;
  a: string;
  b: string;
}

export const QUESTIONS: Question[] = [
  { id: 1, theme: "Pouvoir d'achat et économie", a: "Relever le Smic par la loi au-delà de l'inflation", b: "Laisser la négociation fixer les salaires, sans hausse légale du Smic au-delà de l'inflation" },
  { id: 2, theme: "Pouvoir d'achat et économie", a: "Baisser les impôts des entreprises et du capital", b: "Augmenter les impôts sur les hauts revenus et les patrimoines" },
  { id: 3, theme: "Pouvoir d'achat et économie", a: "Encadrer par la loi les loyers et leur hausse", b: "Laisser le marché fixer les loyers" },
  { id: 4, theme: "Retraites et modèle social", a: "Abaisser l'âge légal de départ en dessous de 64 ans", b: "Maintenir l'âge légal à 64 ans ou le repousser" },
  { id: 5, theme: "Retraites et modèle social", a: "Introduire une part de retraite par capitalisation", b: "Conserver un système entièrement par répartition" },
  { id: 6, theme: "Immigration et intégration", a: "Supprimer ou restreindre le droit du sol", b: "Maintenir le droit du sol" },
  { id: 7, theme: "Immigration et intégration", a: "Fixer chaque année un plafond d'entrées ou de solde migratoire", b: "Ne fixer aucun objectif chiffré d'immigration" },
  { id: 8, theme: "Immigration et intégration", a: "Régulariser les étrangers sans papiers installés depuis longtemps", b: "Ne pas régulariser, renforcer les expulsions" },
  { id: 9, theme: "Immigration et intégration", a: "Réserver les aides sociales et le logement social aux Français", b: "Garantir les mêmes droits sociaux à tous les résidents légaux" },
  { id: 10, theme: "Sécurité et justice", a: "Durcir les sanctions et accélérer les procédures pour les mineurs délinquants", b: "Privilégier l'éducation et la prévention pour les mineurs délinquants" },
  { id: 11, theme: "Sécurité et justice", a: "Construire davantage de places de prison", b: "Développer les peines alternatives à la prison" },
  { id: 12, theme: "Services publics", a: "Réduire le nombre de fonctionnaires", b: "Augmenter les effectifs des services publics" },
  { id: 13, theme: "Services publics", a: "Réguler l'installation des médecins pour garantir l'accès aux soins", b: "Favoriser l'installation par des incitations, sans contrainte" },
  { id: 14, theme: "Écologie et énergie", a: "Développer le nucléaire en priorité", b: "Sortir progressivement du nucléaire au profit des énergies renouvelables" },
  { id: 15, theme: "Écologie et énergie", a: "Imposer des normes écologiques plus contraignantes", b: "Privilégier l'incitation et l'innovation plutôt que de nouvelles contraintes" },
  { id: 16, theme: "Souveraineté et industrie", a: "Protéger la production nationale (droits de douane, préférence nationale ou européenne)", b: "Favoriser le libre-échange et la concurrence internationale" },
  { id: 17, theme: "Souveraineté et industrie", a: "Placer des secteurs stratégiques sous contrôle public", b: "Laisser le secteur privé les gérer, sous régulation" },
  { id: 18, theme: "Institutions et démocratie", a: "Instaurer un référendum d'initiative citoyenne", b: "Conserver la démocratie représentative, sans RIC" },
  { id: 19, theme: "Institutions et démocratie", a: "Introduire une part de proportionnelle aux législatives", b: "Conserver le scrutin majoritaire" },
  { id: 20, theme: "Europe et géopolitique", a: "Sortir de l'Union européenne ou de l'euro", b: "Rester dans l'Union européenne et l'euro" },
  { id: 21, theme: "Europe et géopolitique", a: "Renforcer l'intégration européenne (budget commun, compétences partagées)", b: "Redonner des compétences aux États, sans nouvelle intégration" },
  { id: 22, theme: "Éducation et jeunesse", a: "Donner plus d'autonomie aux établissements scolaires (recrutement, organisation)", b: "Maintenir un cadre national identique pour tous les établissements" },
  { id: 23, theme: "Éducation et jeunesse", a: "Instaurer un service national obligatoire pour les jeunes", b: "Conserver un engagement uniquement volontaire" },
  { id: 24, theme: "Défense", a: "Augmenter fortement le budget de la défense", b: "Maintenir l'effort de défense actuel, ou le réduire au profit d'autres priorités" },
  { id: 25, theme: "Défense", a: "Rester membre de l'OTAN", b: "Quitter l'OTAN ou son commandement intégré" },
];

/** Nombre minimal de questions répondues ET documentées pour qu'un candidat soit classé. */
export const SEUIL_COUVERTURE = 3;

/**
 * Prudence de l'indice de proximité : on fait comme si chaque candidat avait, en plus, trois questions d'importance
 * moyenne (3 × 2 = 6) sans accord ni désaccord. Un score obtenu sur peu de questions est ainsi ramené vers zéro :
 * 3 accords sur 3 (indice +50) ne passent plus devant 7 accords sur 8 (indice +55).
 */
export const K_PRUDENCE = 6;

export type Importance = 1 | 2 | 3;
/** `sansAvis` : la personne a explicitement répondu « ni l'un ni l'autre » (la question est alors écartée du calcul). */
export type Reponses = Record<number, { choix: Choix | null; poids: Importance; sansAvis?: boolean }>;

export interface SourceCitee {
  url: string;
  type: TypeSource;
  date?: string;
}

export interface DetailQuestion {
  question: number;
  accord: boolean;
  choixCandidat: Choix;
  titreMesure: string;
  /** Phrase de la source principale qui établit la position, quand elle est enregistrée. */
  citation?: string;
  /** Source principale (celle de la mesure) puis recoupements. */
  sources: SourceCitee[];
  validation: NiveauValidation;
}

export interface Proximite {
  candidat: Candidat;
  /** Accord brut, de -1 (opposé sur tout) à +1 (d'accord sur tout) ; null si aucune question documentée. */
  score: number | null;
  /**
   * Indice de proximité, de -1 à +1 : l'accord brut ramené vers zéro quand peu de questions sont documentées
   * (voir K_PRUDENCE). C'est lui qui sert au classement ; null si aucune question documentée.
   */
  indice: number | null;
  accords: number;
  desaccords: number;
  /** Questions répondues où la position du candidat est documentée. */
  documentees: number;
  /** Questions auxquelles la personne a répondu (A ou B). */
  repondues: number;
  classe: boolean;
  details: DetailQuestion[];
}

function mesureDe(candidat: Candidat, mesureId: string) {
  return candidat.mesures.find((m) => m.id === mesureId);
}

export function calculerProximite(candidat: Candidat, reponses: Reponses): Proximite {
  const repondues = QUESTIONS.filter((q) => reponses[q.id]?.choix);
  let somme = 0;
  let sommePoids = 0;
  let accords = 0;
  let desaccords = 0;
  const details: DetailQuestion[] = [];

  for (const q of repondues) {
    const pos = POSITIONS.find((p) => p.candidat === candidat.id && p.question === q.id);
    const mesure = pos ? mesureDe(candidat, pos.mesureId) : undefined;
    if (!pos || !mesure) continue; // non documentée : écartée, jamais un désaccord
    const { choix, poids } = reponses[q.id];
    const accord = pos.choix === choix;
    somme += accord ? poids : -poids;
    sommePoids += poids;
    if (accord) accords++;
    else desaccords++;
    details.push({
      question: q.id,
      accord,
      choixCandidat: pos.choix,
      titreMesure: mesure.titre,
      citation: pos.citation,
      sources: [
        { url: mesure.sourceOfficielle, type: pos.typeSource ?? "presse", date: pos.dateSource },
        ...(pos.recoupements ?? []).map((r) => ({ url: r.url, type: r.type, date: r.date })),
      ],
      validation: niveauValidation(pos, mesure.sourceOfficielle),
    });
  }

  const documentees = accords + desaccords;
  return {
    candidat,
    score: sommePoids === 0 ? null : somme / sommePoids,
    indice: sommePoids === 0 ? null : somme / (sommePoids + K_PRUDENCE),
    accords,
    desaccords,
    documentees,
    repondues: repondues.length,
    classe: documentees >= SEUIL_COUVERTURE,
    details,
  };
}

/**
 * Classe tous les candidats : ceux dont la couverture suffit, par indice de proximité décroissant (égalités :
 * ordre alphabétique), puis les autres — listés à part, jamais présentés comme un mauvais score.
 */
export function classerBoussole(reponses: Reponses, candidats: Candidat[] = CANDIDATS) {
  const tous = candidats.map((c) => calculerProximite(c, reponses));
  const parNom = (a: Proximite, b: Proximite) => a.candidat.id.localeCompare(b.candidat.id, "fr");
  const classes = tous.filter((p) => p.classe).sort((a, b) => (b.indice! - a.indice!) || parNom(a, b));
  const autres = tous.filter((p) => !p.classe).sort(parNom);
  return { classes, autres };
}

/**
 * Priorités par thème déduites des réponses de la boussole, pour le volet « effet économique estimé sur ma
 * catégorie » : l'utilisateur ne renseigne ses priorités qu'une fois. Pour chaque thème, on retient l'importance
 * la plus forte parmi les questions auxquelles il a répondu (0 si aucune). Les thèmes propres à la boussole
 * (éducation, défense) n'ont pas de mesures chiffrées dans le score économique : ils sont ignorés ici.
 */
export function poidsThemesDepuisBoussole(reponses: Reponses): PoidsThemes {
  const poids = poidsThemesParDefaut();
  for (const q of QUESTIONS) {
    const r = reponses[q.id];
    if (!r?.choix || !(q.theme in poids)) continue;
    const theme = q.theme as Theme;
    poids[theme] = Math.max(poids[theme], r.poids) as NiveauPriorite;
  }
  return poids;
}
