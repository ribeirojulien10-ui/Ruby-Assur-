export type AventDay = {
  n: number;
  emoji: string;
  title: string;
  paras: string[];
  question: string;
  share: string;
  path: string;
  image: string;
};

/** 25 cases : 1 à 24 décembre (19 h), message de Noël le 25 (12 h). Contenu identique aux posts Facebook. */
export const AVENT_DAYS: AventDay[] = [
  {
    "n": 1,
    "emoji": "🚢",
    "title": "Le plus vieux contrat d'assurance",
    "paras": [
      "Le plus ancien contrat d'assurance connu date de 1347, à Gênes : il couvrait un navire marchand. Près de 700 ans plus tard, on assure toujours ce qui compte, et pas seulement les bateaux.",
      "Chez Ruby Assur', on compare plusieurs compagnies pour trouver la couverture qui correspond à votre situation, sans jargon."
    ],
    "question": "Et vous, qu'aimeriez-vous comprendre en assurance cette année ? Dites-le en commentaire, on y répondra d'ici Noël.",
    "share": "Partagez à quelqu'un qui aime l'histoire",
    "path": "/",
    "image": "/avent/case01.webp"
  },
  {
    "n": 2,
    "emoji": "💧",
    "title": "Situation type : le dégât des eaux du dimanche soir",
    "paras": [
      "Un exemple, pas un témoignage : dimanche soir, une canalisation fuit chez le voisin du dessus. Les bons réflexes : couper l'eau si possible, prendre des photos, puis déclarer le sinistre à son assureur dans les 5 jours ouvrés. Quand deux logements sont touchés, le constat amiable dégât des eaux se remplit à deux.",
      "Chez Ruby Assur', on vous accompagne dans la déclaration et le suivi auprès de l'assureur."
    ],
    "question": "Un dégât à la maison vous est déjà arrivé ? Racontez-nous en commentaire.",
    "share": "Partagez à quelqu'un qui cherche une assurance habitation",
    "path": "/assurance-habitation",
    "image": "/avent/case02.webp"
  },
  {
    "n": 3,
    "emoji": "📦",
    "title": "Locataire : l'assurance est obligatoire",
    "paras": [
      "Depuis la loi du 6 juillet 1989, le locataire d'une résidence principale doit s'assurer contre les risques locatifs (incendie, dégât des eaux...). Le bailleur peut demander l'attestation à la remise des clés, puis chaque année. Un détail qu'on oublie souvent au milieu des cartons.",
      "Chez Ruby Assur', habitation, PNO et assurance scolaire se regardent ensemble, avec un devis gratuit."
    ],
    "question": "Quel est le premier objet que vous mettez dans un carton quand vous déménagez ?",
    "share": "Partagez à un futur locataire",
    "path": "/assurance-habitation",
    "image": "/avent/case03.webp"
  },
  {
    "n": 4,
    "emoji": "🎒",
    "title": "L'assurance scolaire, obligatoire ou pas ?",
    "paras": [
      "Elle n'est pas exigée pour les cours, mais dans le public elle l'est pour les activités facultatives (sorties, séjours, classes de découverte...) et pour la cantine. Elle couvre les dommages que votre enfant subit, et ceux qu'il peut causer. Selon votre contrat habitation, une partie peut déjà être couverte : cela se vérifie.",
      "Chez Ruby Assur', on lit votre contrat avec vous pour éviter les doublons."
    ],
    "question": "Vous avez déjà dû trouver une attestation scolaire la veille d'une sortie ? 😅",
    "share": "Partagez à un parent d'élève",
    "path": "/assurance-habitation",
    "image": "/avent/case04.webp"
  },
  {
    "n": 5,
    "emoji": "👋",
    "title": "Coulisses : un courtier, c'est quoi ?",
    "paras": [
      "Je suis Julien, courtier indépendant dans l'Aisne. « Indépendant » veut dire qu'aucune compagnie ne m'est imposée : je compare plusieurs assureurs (AXA, Generali, Swiss Life, April...) pour votre profil. Et pour vous, c'est gratuit : je suis rémunéré par les compagnies, sans surcoût pour vous."
    ],
    "question": "Vous saviez que faire appel à un courtier ne coûte rien ? Dites-nous si c'était une surprise.",
    "share": "Partagez à quelqu'un qui croit que le courtier coûte cher",
    "path": "/a-propos",
    "image": "/avent/case05.webp"
  },
  {
    "n": 6,
    "emoji": "🐶",
    "title": "Votre chien, votre responsabilité",
    "paras": [
      "Le code civil (article 1243) dit que le propriétaire d'un animal répond des dommages qu'il cause, même si l'animal s'est échappé ou égaré. Pour certains chiens (catégories 1 et 2), l'assurance responsabilité civile est même obligatoire. La santé de l'animal se couvre à part, avec une garantie vétérinaire.",
      "Chez Ruby Assur', on cherche la couverture chien ou chat adaptée à votre compagnon."
    ],
    "question": "Montrez-nous votre compagnon en commentaire ! 🐾",
    "share": "Partagez à un ami propriétaire de chien",
    "path": "/assurance-animaux",
    "image": "/avent/case06.webp"
  },
  {
    "n": 7,
    "emoji": "✨",
    "title": "Situation type : un devis sans jargon",
    "paras": [
      "Un exemple, pas un témoignage : vous nous écrivez en quelques lignes (votre véhicule ou votre logement, votre situation, ce que vous cherchez). On compare les offres du marché pour votre profil et on vous répond sous 24 à 48 h, parfois le jour même pour l'auto ou l'habitation. Le devis est gratuit et sans engagement.",
      "Chez Ruby Assur', un vrai interlocuteur vous répond, par téléphone, mail ou visio."
    ],
    "question": "Qu'est-ce qui vous freine le plus avant de demander un devis ?",
    "share": "Partagez à quelqu'un qui attend encore son devis",
    "path": "/contact",
    "image": "/avent/case07.webp"
  },
  {
    "n": 8,
    "emoji": "🚗",
    "title": "L'assurance auto, obligatoire depuis 1958",
    "paras": [
      "C'est la loi du 27 février 1958 qui a rendu obligatoire l'assurance responsabilité civile des véhicules. Rouler sans assurance est une infraction, même pour un trajet de 5 minutes. Au-delà de ce minimum, les garanties dépendent de votre contrat.",
      "Chez Ruby Assur', tous profils, tous véhicules : on compare plusieurs assureurs, y compris pour les situations compliquées."
    ],
    "question": "C'était quoi, votre première voiture ? 😄",
    "share": "Partagez à un jeune conducteur",
    "path": "/assurance-auto-moto",
    "image": "/avent/case08.webp"
  },
  {
    "n": 9,
    "emoji": "🚙",
    "title": "Situation type : un contrat auto résilié",
    "paras": [
      "Un exemple, pas un témoignage : un conducteur dont l'assureur a résilié le contrat (après un sinistre ou un impayé, par exemple) doit retrouver une assurance, car rouler sans est interdit. Un courtier peut présenter son dossier à plusieurs assureurs, y compris pour les situations compliquées, sans garantie de résultat à l'avance.",
      "Chez Ruby Assur', tous profils, tous véhicules."
    ],
    "question": "Un contrat résilié ou refusé, ça vous est déjà arrivé ? Dites-nous ce qui a été le plus compliqué.",
    "share": "Partagez à quelqu'un qu'un assureur a déjà refusé",
    "path": "/assurance-auto-moto",
    "image": "/avent/case09.webp"
  },
  {
    "n": 10,
    "emoji": "📉",
    "title": "Le bonus-malus, ce chiffre qui suit votre voiture",
    "paras": [
      "Chaque année sans accident responsable, votre coefficient baisse de 5 %. Il s'arrête à 0,50 (la moitié de la prime de référence) après 13 ans sans sinistre responsable. À l'inverse, un sinistre responsable ajoute 25 %.",
      "Chez Ruby Assur', on vérifie votre coefficient avec vous avant de comparer."
    ],
    "question": "Quel est votre coefficient actuel ? (Pas de honte, on a tous commencé à 1 😉)",
    "share": "Partagez à quelqu'un qui ne connaît pas son coefficient",
    "path": "/assurance-auto-moto",
    "image": "/avent/case10.webp"
  },
  {
    "n": 11,
    "emoji": "🛴",
    "title": "Trottinette électrique : obligation d'assurance",
    "paras": [
      "Depuis 2019, les engins de déplacement personnel motorisés (trottinettes, gyroroues...) doivent être couverts par une assurance responsabilité civile. En général, la responsabilité civile du contrat habitation ne la couvre pas : cela se vérifie contrat en main.",
      "Chez Ruby Assur', auto, moto et trottinette ont une page à eux."
    ],
    "question": "Trottinette, vélo électrique ou gyroroue : lequel est dans votre garage ?",
    "share": "Partagez à un utilisateur de trottinette ou de vélo électrique",
    "path": "/assurance-auto-moto",
    "image": "/avent/case11.webp"
  },
  {
    "n": 12,
    "emoji": "🏍️",
    "title": "Situation type : la moto passe l'hiver au garage",
    "paras": [
      "Un exemple, pas un témoignage : la moto dort sous bâche de novembre à mars. Certains assureurs proposent des formules adaptées à l'hivernage, mais cela dépend du contrat : mieux vaut demander avant de résilier ou de réduire des garanties.",
      "Chez Ruby Assur', auto, moto et trottinette ont leur page dédiée."
    ],
    "question": "Votre moto passe l'hiver au chaud ou dehors ? ❄️",
    "share": "Partagez à un motard",
    "path": "/assurance-auto-moto",
    "image": "/avent/case12.webp"
  },
  {
    "n": 13,
    "emoji": "📱",
    "title": "Le constat amiable tient dans votre téléphone",
    "paras": [
      "Il existe une version numérique du constat amiable (l'appli e-constat Auto), qui a la même valeur juridique que le papier, pour un accident matériel entre deux véhicules, sans blessé, quand les deux conducteurs le signent. Il se remplit en quelques minutes sur place, ce qui accélère la déclaration.",
      "Chez Ruby Assur', on vous accompagne dans la déclaration et le suivi du sinistre auprès de l'assureur."
    ],
    "question": "Vous avez déjà rempli un constat sous la pluie ? 🌧️",
    "share": "Partagez à un conducteur de votre entourage",
    "path": "/assurance-auto-moto",
    "image": "/avent/case13.webp"
  },
  {
    "n": 14,
    "emoji": "🔎",
    "title": "Coulisses : comment ça se passe, concrètement ?",
    "paras": [
      "Trois étapes. 1) Vous décrivez votre besoin, par le formulaire ou par téléphone, sans engagement. 2) Je compare les offres du marché pour votre profil. 3) Vous recevez un conseil clair, et vous décidez librement. Réponse sous 24 à 48 h, parfois le jour même pour l'auto ou l'habitation."
    ],
    "question": "Quelle étape vous semble la plus pénible d'habitude ? Dites-le, on adapte.",
    "share": "Partagez à quelqu'un qui repousse son devis",
    "path": "/contact",
    "image": "/avent/case14.webp"
  },
  {
    "n": 15,
    "emoji": "🦷",
    "title": "Le « 100 % Santé », ça existe vraiment",
    "paras": [
      "Déployé entre 2019 et 2021, le 100 % Santé donne accès à des paniers de soins sans reste à charge en optique, en dentaire (prothèses) et en audiologie, pour les assurés dont la complémentaire santé est un contrat responsable. Encore faut-il avoir la bonne mutuelle.",
      "Chez Ruby Assur', on cherche des remboursements adaptés à vos besoins réels, pas à ceux d'un tableau de garanties."
    ],
    "question": "Lunettes, dents ou audition : quel poste vous coûte le plus cher ?",
    "share": "Partagez à quelqu'un qui porte des lunettes",
    "path": "/mutuelle-sante",
    "image": "/avent/case15.webp"
  },
  {
    "n": 16,
    "emoji": "🩺",
    "title": "Situation type : relire sa mutuelle",
    "paras": [
      "Un exemple, pas un témoignage : une mutuelle choisie il y a des années, alors que les besoins ont changé (lunettes, dentaire, enfants qui grandissent). Relire le tableau de garanties, surtout les plafonds de remboursement en optique, dentaire et hospitalisation, évite les mauvaises surprises.",
      "Chez Ruby Assur', on cherche des remboursements adaptés à vos besoins réels."
    ],
    "question": "À quand remonte la dernière fois que vous avez relu votre mutuelle ?",
    "share": "Partagez à quelqu'un qui n'a pas relu sa mutuelle depuis longtemps",
    "path": "/mutuelle-sante",
    "image": "/avent/case16.webp"
  },
  {
    "n": 17,
    "emoji": "🏠",
    "title": "Assurance de prêt : vous n'êtes pas obligé de rester",
    "paras": [
      "Depuis la loi Lemoine (2022), vous pouvez changer d'assurance emprunteur à tout moment, sans frais et sans attendre une date anniversaire, à condition de présenter des garanties équivalentes à celles exigées par la banque.",
      "Chez Ruby Assur', on analyse votre contrat actuel et on cherche une alternative à garanties équivalentes."
    ],
    "question": "Votre assurance de prêt, vous l'avez choisie ou on vous l'a proposée ? 😏",
    "share": "Partagez à un ami qui rembourse un prêt",
    "path": "/assurance-emprunteur",
    "image": "/avent/case17.webp"
  },
  {
    "n": 18,
    "emoji": "🔑",
    "title": "Situation type : acheter sa maison",
    "paras": [
      "Un exemple, pas un témoignage : un couple signe son offre de prêt et la banque lui propose son assurance emprunteur. Bon à savoir : la banque doit accepter une assurance externe si les garanties sont équivalentes. Comparer avant de signer, c'est possible.",
      "Chez Ruby Assur', on analyse votre offre et on cherche une alternative à garanties équivalentes."
    ],
    "question": "Un projet immobilier en vue ? Dites-nous où vous en êtes.",
    "share": "Partagez à quelqu'un qui prépare un achat immobilier",
    "path": "/assurance-emprunteur",
    "image": "/avent/case18.webp"
  },
  {
    "n": 19,
    "emoji": "🎅",
    "title": "Les bêtises des enfants, c'est pour les parents",
    "paras": [
      "D'après l'article 1242 du code civil, les parents qui exercent l'autorité parentale sont responsables des dommages causés par leurs enfants mineurs vivant chez eux. Une balle dans la vitrine du voisin, un cadeau cassé chez des amis : c'est la responsabilité civile de la famille qui joue, selon votre contrat habitation.",
      "Chez Ruby Assur', habitation, PNO et scolaire se regardent ensemble."
    ],
    "question": "Quelle est la plus belle bêtise de votre enfance ? 😄",
    "share": "Partagez à un parent à bout de nerfs",
    "path": "/assurance-habitation",
    "image": "/avent/case19.webp"
  },
  {
    "n": 20,
    "emoji": "💬",
    "title": "Coulisses : vos questions les plus posées",
    "paras": [
      "« C'est payant ? » Non, le recours à un courtier est gratuit pour vous. « Vous êtes seulement dans l'Aisne ? » Non, j'accompagne des clients dans toute la France, par téléphone, mail et visio. « Et si j'ai un sinistre ? » Je vous accompagne dans la déclaration et le suivi auprès de l'assureur."
    ],
    "question": "Une autre question ? Posez-la en commentaire, on répond à tout le monde.",
    "share": "Partagez à celui qui pose toujours ces questions",
    "path": "/contact",
    "image": "/avent/case20.webp"
  },
  {
    "n": 21,
    "emoji": "🔄",
    "title": "Changer d'assureur, c'est possible",
    "paras": [
      "Passé un an de contrat, l'assurance auto, moto et habitation peut être résiliée à tout moment (loi Hamon). C'est aussi vrai pour la complémentaire santé depuis décembre 2020. Le nouvel assureur peut même s'occuper de la résiliation.",
      "Chez Ruby Assur', on gère les démarches à votre place."
    ],
    "question": "Quel est le contrat que vous n'avez jamais osé remettre en question ?",
    "share": "Partagez à quelqu'un qui paie le même contrat depuis 10 ans",
    "path": "/contact",
    "image": "/avent/case21.webp"
  },
  {
    "n": 22,
    "emoji": "👷",
    "title": "La décennale, une loi de 1978",
    "paras": [
      "La loi Spinetta du 4 janvier 1978 impose aux professionnels du bâtiment une assurance décennale : elle protège le client des désordres graves pendant 10 ans après la réception des travaux. L'attestation doit figurer sur les devis et les factures.",
      "Chez Ruby Assur', on s'occupe de la décennale des artisans et professionnels du bâtiment."
    ],
    "question": "Vous êtes artisan ? Identifiez un collègue qui doit renouveler son attestation 👇",
    "share": "Partagez à un artisan de votre entourage",
    "path": "/assurance-decennale",
    "image": "/avent/case22.webp"
  },
  {
    "n": 23,
    "emoji": "🏪",
    "title": "Situation type : l'artisan, le commerçant, l'indépendant",
    "paras": [
      "Un exemple, pas un témoignage : quelqu'un ouvre un commerce ou se lance à son compte et se demande s'il lui faut une multirisque, une responsabilité civile pro, une prévoyance. Chaque activité a ses risques et ses obligations (local, matériel, perte d'activité, clients). Un premier échange permet de faire le point.",
      "Chez Ruby Assur', on accompagne artisans, TPE, commerçants et indépendants."
    ],
    "question": "Vous êtes à votre compte ? Dites-nous votre métier, on vous dira à quoi penser.",
    "share": "Partagez à un commerçant ou un indépendant",
    "path": "/multirisque-pro",
    "image": "/avent/case23.webp"
  },
  {
    "n": 24,
    "emoji": "🔍",
    "title": "Et le courtier, qui le contrôle ?",
    "paras": [
      "Un courtier en assurance doit être immatriculé à l'ORIAS et justifier d'une responsabilité civile professionnelle. Vous pouvez vérifier en 30 secondes sur orias.fr. Chez Ruby Assur', c'est le numéro 24007878.",
      "Cette dernière case est aussi un merci : à vous qui lisez, commentez et partagez depuis 24 jours. Belle soirée de réveillon 🎅"
    ],
    "question": "Quel a été votre fun fact préféré du calendrier ?",
    "share": "Partagez pour dire merci à quelqu'un qui compte",
    "path": "/a-propos",
    "image": "/avent/case24.webp"
  },
  {
    "n": 25,
    "emoji": "🎄",
    "title": "Joyeux Noël",
    "paras": [
      "Merci pour votre confiance, vos messages et vos partages tout au long de ce calendrier. En assurance comme dans la vie, ce qui compte, c'est d'être bien entouré et bien protégé. On vous souhaite une belle journée en famille, et on reste là pour 2027."
    ],
    "question": "",
    "share": "Partagez nos vœux à vos proches",
    "path": "/",
    "image": "/avent/case25.webp"
  }
];
