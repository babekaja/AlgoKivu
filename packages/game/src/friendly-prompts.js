// Consignes en langage courant. Le programme, les entrées et les tests restent les mêmes.
const rows = {
  premier: [
    18,
    'Ton robot vient d’arriver à Bukavu. Fais-lui dire bonjour.',
    'Affiche le texte exact « Bonjour Bukavu ».|Pour écrire un texte en pseudo-code, mets-le entre guillemets droits.',
  ],
  budget: [
    22,
    'Tu veux acheter quatre cahiers. Chacun coûte trois unités.',
    'Multiplie la quantité de cahiers par le prix d’un cahier.|Range le résultat dans total ; la dernière ligne l’affiche.',
  ],
  incremente: [
    24,
    'Le jeu vient d’ajouter trois points à ton score.',
    'Repars du score lu, pas d’un nombre fixe.|Ajoute 3 puis affiche le nouveau score.',
  ],
  parentheses: [
    21,
    'Tu veux entourer un jardin rectangulaire avec une ficelle.',
    'Additionne la largeur et la longueur.|Multiplie cette somme par 2 : les parenthèses indiquent ce qu’on calcule d’abord.',
  ],
  echange: [
    23,
    'Deux boîtes contiennent des objets. Tu veux échanger leur contenu.',
    'Garde d’abord une valeur dans temp pour ne pas la perdre.|Échange a et b. Le programme affichera d’abord a, puis b.',
  ],
  lire: [
    25,
    'Un commerçant te donne un nombre de sacs. Le robot doit le prendre en compte.',
    'Complète la ligne qui reçoit la valeur saisie.|Laisse le programme afficher la valeur qu’il a lue.',
  ],
  salut: [
    20,
    'Amina ouvre le jeu. Tu veux l’accueillir par son prénom.',
    'Assemble « Bonjour » suivi d’une espace et de la valeur de nom.|N’écris pas le mot nom entre guillemets : c’est la variable qui contient le prénom.',
  ],
  moyenne: [
    26,
    'Trois notes sont prêtes. Tu veux savoir ce qu’elles donnent en moyenne.',
    'Additionne les trois notes a, b et c.|Divise la somme par 3, puis affiche le résultat.',
  ],
  seuil: [
    31,
    'Tu veux que le robot annonce qui passe le seuil de 10 sur 20.',
    'Affiche « Admis » à partir de 10, exactement 10 compris.|En dessous de 10, la branche Sinon affiche « À revoir ».',
  ],
  signe: [
    28,
    'Imagine un thermomètre. Il faut distinguer au-dessus, au-dessous et pile à zéro.',
    'Commence par le cas où n est positif.|Dans Sinon, sépare le cas nul du cas négatif.',
  ],
  'plus-grand': [
    27,
    'Deux paniers ont des tailles différentes. Le robot doit dire laquelle est la plus grande.',
    'Compare a et b.|Affiche la plus grande valeur. Si elles sont égales, afficher l’une ou l’autre donne la même valeur.',
  ],
  intervalle: [
    31,
    'Une pièce doit rester entre 18 et 25 degrés, bornes comprises.',
    'Vérifie que t est au moins 18 ET au plus 25.|Complète avec l’opérateur qui exige les deux conditions en même temps.',
  ],
  ou: [
    30,
    'On peut entrer au spectacle avec un billet ou avec une invitation.',
    'La personne entre si elle a l’un des deux, même si elle a aussi l’autre.|Relie les deux conditions avec l’opérateur adapté.',
  ],
  non: [
    30,
    'Le signal ouvert indique si la porte est ouverte. Tu veux signaler l’inverse.',
    'Si ouvert vaut Vrai, la sortie doit être Faux.|Si ouvert vaut Faux, la sortie doit être Vrai.',
  ],
  somme: [
    29,
    'Tu accumules un point au premier tour, deux au suivant, et ainsi de suite.',
    'Le compteur doit aller de 1 jusqu’à n, n compris.|Ajoute le compteur à total à chaque tour. Pour n = 0, affiche 0.',
  ],
  tantque: [
    32,
    'Tu fais un compte à rebours sans afficher zéro.',
    'Tant que n est positif, affiche-le.|Diminue ensuite n d’une unité pour que la boucle finisse.',
  ],
  repeter: [
    29,
    'Le robot doit faire au moins un pas de deux, puis s’arrêter quand il atteint 6 ou plus.',
    'La première addition de 2 est obligatoire, même si n vaut déjà 8.|Dans « Jusqu’à », écris la condition qui arrête la boucle.',
  ],
  chemin: [
    46,
    'Dans le schéma, prends le chemin qui correspond au stock disponible.',
    'Si le stock est supérieur à zéro, le résultat est « Disponible ».|Sinon, le résultat est « Épuisé ».',
  ],
  pas: [
    37,
    'Tu veux voir comment i et total évoluent, un tour à la fois.',
    'Après l’addition, fais avancer i d’une unité.|Une fois le code lancé, ouvre « Voir la trace » pour suivre les valeurs.',
  ],
  dernier: [
    33,
    'Tu prends le dernier objet sur l’étagère. Sa place dépend de la longueur du tableau.',
    'Les places commencent à l’indice 0.|Calcule l’indice de la dernière case et affiche le contenu de cette case.',
  ],
  'total-tableau': [
    33,
    'Tu comptes tous les objets répartis dans plusieurs boîtes.',
    'Pour chaque indice i, ajoute la valeur t[i], pas l’indice i.|Si le tableau est vide, la somme reste à zéro.',
  ],
  maximum: [
    40,
    'Plusieurs élèves ont une note. Tu cherches la plus haute et sa première position.',
    'Garde dans m l’indice du meilleur résultat trouvé.|En cas d’égalité, conserve le premier indice. Affiche d’abord la note, puis l’indice.',
  ],
  selection: [
    40,
    'Tu ranges une rangée de blocs du plus petit au plus grand.',
    'Dans la partie non triée, compare t[j] à la valeur du minimum actuel.|Après avoir trouvé le minimum, échange-le avec t[i].',
  ],
  bulles: [
    46,
    'Pour trier ces blocs, tu n’as le droit d’échanger que deux voisins.',
    'Échange deux voisins seulement si la valeur à gauche est plus grande.|Utilise la valeur gardée dans temp pour finir l’échange.',
  ],
  reste: [
    39,
    'Tu remplis des paquets de b objets. Il faut compter ceux qui restent hors des paquets.',
    'Utilise a et b saisis par le programme.|Affiche le reste de la division avec Mod(a, b).',
  ],
  texte: [
    35,
    'Tu veux retrouver un petit mot à l’intérieur d’une phrase, comme avec une loupe.',
    'Cherche mot dans phrase, dans cet ordre.|Affiche la position en partant de 1 ; si le mot est absent, le résultat est 0.',
  ],
  fonction: [
    45,
    'Tu prépares un petit outil qui additionne deux valeurs et rend le résultat.',
    'À l’intérieur de somme, utilise les deux paramètres a et b.|La fonction retourne sa réponse ; le programme l’affiche ensuite.',
  ],
  procedure: [
    19,
    'Tu as déjà écrit la recette d’un salut. Il reste à la lancer avec le prénom saisi.',
    'Utilise Appeler suivi du nom de la procédure bonjour.|Passe-lui la valeur de personne.',
  ],
  panier: [
    35,
    'À la bourse aux livres, un lecteur veut savoir si son budget couvre les livres choisis.',
    'Dans la fonction total, additionne tous les prix, même si la liste est vide.|Affiche le prix total. Si le budget suffit, égalité comprise, affiche « Achat accepté » ; sinon « Budget insuffisant ».',
  ],
  'nov-identite': [
    19,
    'Tu veux que le robot présente quelqu’un par son prénom et son âge.',
    'Lis le prénom et l’âge.|Affiche exactement un message comme « Amina a 16 ans. » avec le point final.',
  ],
  'nov-operations': [
    24,
    'Tu fabriques une petite calculatrice pour deux nombres.',
    'Affiche la somme, la différence a − b, puis le produit.|Affiche ensuite le quotient a ÷ b seulement si b n’est pas zéro.',
  ],
  'nov-moyenne': [
    26,
    'Tu viens de recevoir trois notes et veux calculer ta moyenne.',
    'Additionne les trois notes.|Divise la somme par nombreNotes, qui vaut 3, puis affiche le résultat.',
  ],
  'nov-signe': [
    28,
    'Le robot lit un nombre qui peut être sous zéro, à zéro ou au-dessus.',
    'Au-dessus de zéro, affiche « Positif » ; en dessous, affiche « Négatif ».|Pour zéro exactement, affiche « Nul ».',
  ],
  'nov-parite': [
    38,
    'Tu veux savoir si tu peux mettre tous les objets par paires.',
    'Cherche le reste quand tu divises n par 2.|S’il vaut 0, affiche « Pair » ; sinon « Impair ». Le test marche aussi pour les nombres négatifs.',
  ],
  'nov-maximum': [
    27,
    'Deux joueurs comparent leurs scores. Il faut prévoir le match nul.',
    'Si les scores sont identiques, affiche « Égaux ».|Sinon, affiche la valeur du score le plus grand.',
  ],
  'nov-majorite': [
    34,
    'La règle de cet exercice est simple : la limite est 18 ans.',
    'À 18 ans ou plus, affiche « Majeur ».|En dessous, affiche « Mineur ».',
  ],
  'nov-table': [
    39,
    'Tu prépares la table de multiplication d’un nombre pour un camarade.',
    'Commence au multiplicateur 1 et termine à 10.|À chaque tour, affiche le nombre choisi multiplié par i.',
  ],
  'nov-pairs': [
    38,
    'Tu dois imprimer uniquement les nombres pairs de 1 à 100.',
    'Multiplie successivement 1, 2, 3… par 2.|Arrête la boucle quand le dernier nombre affiché est 100.',
  ],
  'nov-somme': [
    29,
    'Tu veux additionner 1 + 2 + 3… jusqu’au nombre demandé.',
    'Commence le total à zéro.|Ajoute chaque entier jusqu’à n. Si n vaut zéro, le total reste zéro.',
  ],
  'nov-sentinelle': [
    32,
    'Tu notes une série de nombres. La personne appuie sur zéro pour signaler la fin.',
    'Additionne les valeurs tant que celle que tu viens de lire n’est pas zéro.|Au premier zéro, arrête de lire et affiche le total.',
  ],
  'nov-code': [
    37,
    'Le robot attend le code fictif « kivu » pour ouvrir une porte dans le jeu.',
    'Tant que la réponse ne correspond pas à « kivu », lis un nouvel essai.|Quand le code est bon, affiche « Accès accordé » une seule fois.',
  ],
  'nov-fibonacci': [
    40,
    'Construis une suite où chaque nouveau terme est la somme des deux précédents.',
    'Pars de 0 et 1. À chaque tour, affiche a et calcule a + b.|Déplace les valeurs sans perdre la somme. Pour n = 7, tu dois voir 0, 1, 1, 2, 3, 5, 8.',
  ],
  'nov-div': [
    39,
    'Tu remplis des sacs. Tu veux connaître les sacs pleins et les objets qui restent.',
    'Utilise DIV pour trouver combien de sacs sont vraiment pleins.|Utilise MOD pour le nombre d’objets non emballés. La taille d’un sac n’est jamais nulle.',
  ],
  'nov-selon': [
    41,
    'Le robot lit le numéro du bouton choisi dans un menu.',
    '1 affiche « Jouer », 2 affiche « Aide », 3 affiche « Quitter ».|Tout autre nombre affiche « Choix inconnu ».',
  ],
};
export const friendlyCount = Object.keys(rows).length;
export function promptFor(id) {
  const row = rows[id];
  return row
    ? { art: 'game' + String(row[0]).padStart(2, '0'), context: row[1], steps: row[2].split('|') }
    : null;
}
