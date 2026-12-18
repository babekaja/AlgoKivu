// 42 complétions, une pour chaque question des parties I à VI d'Exercice pour novices.
const c = (before, after, terms, help) => ({
  before,
  after,
  terms: Array.isArray(terms) ? terms : [terms],
  help,
});
export const revisionChapters = [
  {
    id: 'bases',
    title: 'Les bases',
    art: 'novBook',
    items: [
      c(
        'Un algorithme est une suite d’étapes qui sert à ',
        ' un problème.',
        ['résoudre', 'solutionner'],
        'Il décrit comment passer du problème au résultat.',
      ),
      c(
        'L’algorithme décrit les étapes. Le programme les traduit dans un ',
        ' de programmation.',
        'langage',
        'Le même algorithme peut être programmé en plusieurs langages.',
      ),
      c(
        'Une ',
        ' dit à l’ordinateur quelle action réaliser.',
        'instruction',
        'Lire, calculer et afficher sont des exemples.',
      ),
      c(
        'Une ',
        ' est un emplacement nommé où l’on garde une valeur.',
        'variable',
        'On peut réutiliser la valeur grâce au nom.',
      ),
      c(
        'Pour réutiliser un résultat plus tard, je peux le ',
        ' dans une variable.',
        ['stocker', 'mémoriser', 'enregistrer', 'garder'],
        'Une variable évite de perdre le résultat entre deux instructions.',
      ),
      c(
        'Une ',
        ' représente une valeur qui ne change pas pendant l’exécution.',
        'constante',
        'Par exemple, le nombre de notes est fixé à trois dans l’exercice de moyenne.',
      ),
      c(
        'Une variable peut changer ; une constante reste ',
        ' .',
        ['fixe', 'constante', 'inchangée', 'identique'],
        'La différence porte sur le droit de modifier la valeur.',
      ),
      c(
        'Les données reçues sont les entrées. Le résultat produit est la ',
        ' .',
        'sortie',
        'Exemple : deux nombres entrent, leur somme sort.',
      ),
      c(
        'Les trois grandes structures sont la séquence, la condition et la ',
        ' .',
        ['répétition', 'boucle', 'itération'],
        'Une séquence enchaîne, une condition décide, une boucle répète.',
      ),
    ],
  },
  {
    id: 'types',
    title: 'Variables et types',
    art: 'novCalc',
    items: [
      c(
        'Outre les entiers, les réels et le texte, un ',
        ' représente seulement Vrai ou Faux.',
        ['booléen', 'type booléen'],
        'Les tests produisent souvent cette valeur.',
      ),
      c(
        'Le nombre 4,5 est un ',
        ' alors que 4 est un entier.',
        ['réel', 'nombre réel', 'décimal', 'nombre décimal'],
        'Un réel peut avoir une partie fractionnaire.',
      ),
      c(
        'Un nom comme « Amina » se stocke dans une chaîne de ',
        ' .',
        ['caractères', 'caractere', 'caractères'],
        'Il est stocké comme du texte, pas comme un nombre.',
      ),
      c(
        'L’âge exprimé en années complètes se stocke dans un ',
        ' .',
        ['entier', 'nombre entier'],
        'Cette unité ne garde pas de fraction d’année.',
      ),
      c(
        'Une ',
        ' place ou remplace une valeur dans une variable.',
        'affectation',
        'Elle est représentée par la flèche ←.',
      ),
      c(
        'Après X ← 10, la variable X contient ',
        ' .',
        '10',
        'La partie à gauche reçoit la valeur de droite.',
      ),
      c(
        'Si X vaut 10, après X ← X + 1, X vaut ',
        ' .',
        '11',
        'La variable change : sa nouvelle valeur remplace l’ancienne.',
      ),
    ],
  },
  {
    id: 'ops',
    title: 'Les opérateurs',
    art: 'novCalc',
    items: [
      c(
        'Les signes +, −, × et ÷ sont des opérateurs ',
        ' .',
        'arithmétiques',
        'Ils permettent d’additionner, soustraire, multiplier et diviser.',
      ),
      c(
        'La flèche ← affecte une valeur. Le signe = sert à ',
        ' deux valeurs.',
        ['comparer', 'tester', 'comparer l’égalité de'],
        'Affecter modifie la variable ; comparer donne Vrai ou Faux.',
      ),
      c('MOD donne le ', ' d’une division.', 'reste', '17 MOD 5 donne 2.'),
      c(
        'DIV donne le quotient ',
        ' d’une division.',
        'entier',
        '17 DIV 5 donne 3, sans la partie décimale.',
      ),
      c(
        'ET demande que les deux conditions soient vraies ; ',
        ' demande qu’au moins une le soit.',
        'OU',
        'Avec OU, les deux conditions peuvent aussi être vraies.',
      ),
      c(
        'Le signe ≠ se lit « ',
        ' ».',
        ['différent de', 'n’est pas égal à', 'non égal à', 'inégal à'],
        'Dans le pseudo-code du jeu, tu peux aussi écrire <>.',
      ),
    ],
  },
  {
    id: 'conditions',
    title: 'Les conditions',
    art: 'novChoice',
    items: [
      c(
        'Si… Alors lance une instruction uniquement quand la condition est ',
        ' .',
        'vraie',
        'Sans Sinon, il n’y a rien à faire quand elle est fausse.',
      ),
      c(
        'Avec Si… Alors… Sinon, la branche Sinon se lance lorsque la condition est ',
        ' .',
        'fausse',
        'On obtient deux chemins possibles.',
      ),
      c(
        'Une condition est une expression dont la valeur est Vrai ou ',
        ' .',
        'faux',
        'Ce résultat permet de choisir une branche.',
      ),
      c(
        'On peut placer un Si à l’intérieur d’un autre Si. Les tests sont alors ',
        ' .',
        ['imbriqués', 'emboîtés'],
        'Cette structure aide à séparer plusieurs cas.',
      ),
      c(
        'Selon… Cas choisit une branche en fonction de la ',
        ' obtenue par l’expression.',
        'valeur',
        'Si aucune valeur de Cas ne correspond, Sinon peut prendre le relais.',
      ),
      c(
        'Une condition composée combine au moins deux conditions simples avec une opération comme ET ou ',
        ' .',
        'OU',
        'Par exemple : n >= 1 ET n <= 10.',
      ),
    ],
  },
  {
    id: 'boucles',
    title: 'Les boucles',
    art: 'novLoop',
    items: [
      c(
        'Une boucle sert à ',
        ' un groupe d’instructions.',
        ['répéter', 'recommencer', 'réexécuter'],
        'On n’a pas besoin de recopier les mêmes lignes.',
      ),
      c(
        'Pour utilise souvent un ',
        ' qui prend plusieurs valeurs successives.',
        ['compteur', 'indice', 'index'],
        'Par exemple, i prend les valeurs de 1 à 10.',
      ),
      c(
        'Tant que teste sa condition ',
        ' d’exécuter le corps.',
        'avant',
        'Si elle est fausse dès le début, il n’y a aucun tour.',
      ),
      c(
        'Pour est pratique quand le nombre de tours est ',
        ' à l’avance.',
        ['connu', 'déterminé', 'fixé'],
        'Quand l’arrêt dépend d’une prochaine entrée, Tant que convient mieux.',
      ),
      c(
        'Une boucle qui ne se termine jamais est une boucle ',
        ' .',
        'infinie',
        'Elle peut apparaître quand le compteur ne change pas.',
      ),
      c(
        'Une boucle évite de ',
        ' plusieurs fois la même instruction.',
        ['recopier', 'réécrire', 'dupliquer', 'écrire', 'répéter'],
        'Elle rend le programme plus court et plus facile à corriger.',
      ),
      c(
        'Si on s’arrête seulement au premier zéro saisi, le nombre de tours est ',
        ' au départ.',
        ['inconnu', 'indéterminé', 'non connu'],
        'On ne sait pas quand l’utilisateur saisira zéro.',
      ),
    ],
  },
  {
    id: 'reflechir',
    title: 'Réfléchir et vérifier',
    art: 'novReview',
    items: [
      c(
        'Avant de coder, identifier les entrées et la ',
        ' aide à comprendre le problème.',
        'sortie',
        'On peut ensuite choisir le traitement qui relie les deux.',
      ),
      c(
        'On peut écrire des algorithmes différents pour un même problème, s’ils donnent le même ',
        ' attendu.',
        ['résultat', 'comportement'],
        'Ils peuvent utiliser plus ou moins de temps ou de mémoire.',
      ),
      c(
        'Vérifier la valeur exacte du seuil, par exemple 18 ans, est un test de cas ',
        ' .',
        'limite',
        'Les tests doivent couvrir les cas habituels et les valeurs particulières.',
      ),
      c(
        'Un programme qui tourne mais donne le mauvais résultat a une erreur de ',
        ' .',
        ['logique', 'raisonnement'],
        'Le code peut être valide sans résoudre correctement le problème.',
      ),
      c(
        'Oublier FinSi est une erreur de ',
        ' ; mettre > à la place de >= peut être une erreur de logique.',
        'syntaxe',
        'La syntaxe concerne les règles d’écriture. La logique concerne le résultat.',
      ),
      c(
        'Découper un problème donne des étapes plus petites, plus faciles à comprendre et à ',
        ' .',
        ['tester', 'vérifier', 'résoudre', 'corriger', 'gérer'],
        'On peut vérifier chaque étape avant d’assembler le tout.',
      ),
      c(
        'Un bon algorithme donne le résultat voulu, se termine et reste facile à ',
        ' .',
        ['lire', 'comprendre', 'suivre', 'maintenir'],
        'On recherche la clarté en plus de la justesse et de l’arrêt.',
      ),
    ],
  },
];
export const totalReviews = revisionChapters.reduce((n, c) => n + c.items.length, 0);
export const reviewKey = (chapter, i) => chapter.id + ':' + i;
export function normalizeTerm(input) {
  return String(input)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/[’‘]/g, "'")
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ');
}
export const matchesTerm = (ex, input) =>
  ex.terms.some((term) => normalizeTerm(term) === normalizeTerm(input));
