const story = (title, body, example, caption, art = 'variables') => ({
  type: 'story',
  title,
  body,
  example,
  caption,
  art,
});
const order = (items, initial, hint = 'Pense aux étapes !') => ({
  type: 'order',
  items,
  initial,
  hint,
});
const choice = (title, code, options, answer, explanation) => ({
  type: 'choice',
  title,
  code,
  options,
  answer,
  explanation,
});
export const steps = [
  { id: 'read', text: 'Lire deux nombres', art: 'read' },
  { id: 'calc', text: 'Calculer la somme', art: 'calc' },
  { id: 'print', text: 'Afficher le résultat', art: 'print' },
];
export const lessons = [
  {
    id: 'bases',
    title: 'Les bases',
    subtitle: 'Premiers algorithmes',
    art: 'algorithm',
    xp: 60,
    steps: [
      story(
        'Un algorithme, c’est une recette !',
        'Pour résoudre un problème, on écrit des étapes claires dans le bon ordre.',
        'Lire → Calculer → Afficher',
        'Lis les données, utilise-les, puis montre le résultat.',
        'algorithm',
      ),
      story(
        'Une variable, c’est une boîte !',
        'Elle permet de conserver une valeur.',
        'âge ← 18',
        'La variable âge contient 18.',
      ),
      order(steps, ['calc', 'print', 'read']),
      choice(
        'Que va afficher cet algorithme ?',
        ['a ← 3', 'b ← 4', 'Afficher (a + b)'],
        ['3', '7', '34'],
        1,
        'On additionne les deux nombres : 3 + 4 = 7.',
      ),
      choice(
        'Par quoi faut-il commencer ?',
        ['Objectif : calculer la somme de deux nombres'],
        ['Afficher le résultat', 'Lire les deux nombres', 'Effacer les nombres'],
        1,
        'Il faut connaître les nombres avant de pouvoir les additionner.',
      ),
    ],
  },
  {
    id: 'variables',
    title: 'Variables',
    subtitle: 'Mémoriser une valeur',
    art: 'variableIcon',
    xp: 40,
    steps: [
      story(
        'Une variable, c’est une boîte !',
        'Elle permet de conserver une valeur.',
        'âge ← 18',
        'La variable âge contient 18.',
      ),
      choice(
        'Que contient la boîte points ?',
        ['points ← 5', 'Afficher (points)'],
        ['0', '5', 'points'],
        1,
        'La flèche ← place la valeur 5 dans la variable.',
      ),
      choice(
        'Quelle valeur reste à la fin ?',
        ['score ← 2', 'score ← 9', 'Afficher (score)'],
        ['2', '11', '9'],
        2,
        'La nouvelle valeur 9 remplace la valeur 2.',
      ),
    ],
  },
  {
    id: 'conditions',
    title: 'Conditions',
    subtitle: 'Faire un choix',
    art: 'conditionIcon',
    xp: 40,
    steps: [
      story(
        'Si… alors… sinon !',
        'Une condition permet de choisir quelle action faire selon la situation.',
        'Si pluie → prendre un parapluie',
        'Si la condition est fausse, on peut faire autre chose.',
        'conditionIcon',
      ),
      choice(
        'Quel message va s’afficher ?',
        ['âge ← 18', 'Si âge ≥ 18 alors Afficher « Adulte »', 'Sinon Afficher « Mineur »'],
        ['Adulte', 'Mineur', 'Aucun'],
        0,
        '18 est supérieur ou égal à 18 : la condition est vraie.',
      ),
      choice(
        'La condition est-elle vraie ?',
        ['note ← 8', 'Tester note ≥ 10'],
        ['Vraie', 'Fausse'],
        1,
        '8 est plus petit que 10.',
      ),
    ],
  },
  {
    id: 'calculs',
    title: 'Calculs',
    subtitle: 'Jongler avec les nombres',
    art: 'calc',
    xp: 40,
    steps: [
      story(
        'Calcule, puis garde le résultat.',
        'On peut ranger le résultat d’un calcul dans une variable.',
        'total ← 4 × 3',
        'La variable total contient 12.',
        'calc',
      ),
      choice(
        'Que va afficher ce calcul ?',
        ['total ← 10 - 3', 'Afficher (total)'],
        ['13', '7', '3'],
        1,
        '10 moins 3 donne 7.',
      ),
      choice(
        'Quel résultat obtiens-tu ?',
        ['a ← 4', 'b ← 2', 'Afficher (a × b)'],
        ['6', '42', '8'],
        2,
        'Le signe × indique une multiplication.',
      ),
    ],
  },
  {
    id: 'entrees',
    title: 'Entrées et sorties',
    subtitle: 'Lire et afficher',
    art: 'read',
    xp: 40,
    steps: [
      story(
        'Écouter avant de parler.',
        'Lire reçoit une valeur ; Afficher montre une valeur.',
        'Lire (prénom) → Afficher (prénom)',
        'Si on saisit Amina, le programme affiche Amina.',
        'read',
      ),
      choice(
        'Quelle instruction reçoit une valeur ?',
        ['Entrée : le prénom de la personne'],
        ['Lire (prénom)', 'Afficher (prénom)', 'Effacer (prénom)'],
        0,
        'Lire permet de récupérer ce que la personne a saisi.',
      ),
      order(steps, ['print', 'calc', 'read'], 'La sortie arrive à la fin.'),
    ],
  },
  {
    id: 'boucles',
    title: 'Boucles',
    subtitle: 'Répéter sans recopier',
    art: 'algorithm',
    xp: 50,
    steps: [
      story(
        'Une boucle répète une action.',
        'Plutôt que de réécrire une instruction plusieurs fois, indique combien de fois la répéter.',
        'Répéter 3 fois → Afficher « Bonjour »',
        'Le même message s’affiche trois fois.',
        'algorithm',
      ),
      choice(
        'Combien de fois dit-on Bonjour ?',
        ['Répéter 4 fois :', '  Afficher « Bonjour »'],
        ['1', '3', '4'],
        2,
        'La boucle exécute son corps quatre fois.',
      ),
      choice(
        'Quelle est la valeur finale ?',
        ['x ← 0', 'Répéter 3 fois : x ← x + 2'],
        ['3', '6', '2'],
        1,
        'La valeur passe de 0 à 2, puis à 4, puis à 6.',
      ),
    ],
  },
  {
    id: 'traces',
    title: 'Lire un programme',
    subtitle: 'Suivre les valeurs',
    art: 'print',
    xp: 50,
    steps: [
      story(
        'Suis les lignes, une par une.',
        'Écris les valeurs des variables après chaque instruction : c’est une trace.',
        'x ← 2 ; x ← x + 1',
        'Après la deuxième instruction, x vaut 3.',
        'print',
      ),
      choice(
        'Quel nombre s’affiche ?',
        ['x ← 4', 'y ← x + 1', 'x ← 9', 'Afficher (y)'],
        ['9', '4', '5'],
        2,
        'y a été calculé quand x valait 4. Changer x après ne change pas y.',
      ),
      choice(
        'Qu’affiche la dernière ligne ?',
        ['a ← 2', 'a ← a × 3', 'Afficher (a + 1)'],
        ['7', '6', '9'],
        0,
        'a vaut 6 après la multiplication, puis on affiche 6 + 1.',
      ),
    ],
  },
  {
    id: 'defi',
    title: 'Défi final',
    subtitle: 'Tout mettre en pratique',
    art: 'trophy',
    xp: 60,
    steps: [
      choice(
        'Quel résultat obtiens-tu ?',
        ['n ← 5', 'Si n > 3 alors n ← n + 2', 'Afficher (n)'],
        ['5', '3', '7'],
        2,
        'La condition est vraie, donc 2 s’ajoute à 5.',
      ),
      order(steps, ['print', 'read', 'calc'], 'Il faut des données avant le calcul.'),
      choice(
        'Combien vaut total ?',
        ['total ← 0', 'Répéter 2 fois : total ← total + 4', 'Afficher (total)'],
        ['8', '4', '6'],
        0,
        'On ajoute 4 deux fois, donc 0 + 4 + 4 = 8.',
      ),
    ],
  },
];
export const lessonById = Object.assign(
  Object.create(null),
  Object.fromEntries(lessons.map((l) => [l.id, l])),
);
export function move(items, from, to) {
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    to < 0 ||
    from >= items.length ||
    to >= items.length ||
    from === to
  )
    return items;
  const copy = [...items];
  copy.splice(to, 0, copy.splice(from, 1)[0]);
  return copy;
}
export const rightOrder = (items, actual) =>
  items.length === actual.length && items.every((step, n) => step.id === actual[n]);
export function dateKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export const blank = {
  introduced: false,
  name: 'Apprenant',
  completed: {},
  preferences: { reduceMotion: false },
};
export function normalize(raw) {
  if (!raw || typeof raw !== 'object') return blank;
  const completed = Object.fromEntries(
    Object.entries(raw.completed ?? {})
      .filter(
        ([id, record]) =>
          lessonById[id] &&
          typeof record?.day === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(record.day),
      )
      .map(([id, r]) => [
        id,
        {
          day: r.day,
          xp: Math.min(lessonById[id].xp, Math.max(0, Number(r.xp) || 0)),
          score: Math.min(100, Math.max(0, Number(r.score) || 0)),
        },
      ]),
  );
  return {
    introduced: raw.introduced === true,
    name: (typeof raw.name === 'string' && raw.name.trim().slice(0, 24)) || blank.name,
    completed,
    preferences: { reduceMotion: raw.preferences?.reduceMotion === true },
  };
}
export const xpFor = (s) => Object.values(s.completed).reduce((sum, x) => sum + x.xp, 0);
export function complete(s, lesson, correct, total, now = new Date()) {
  if (s.completed[lesson.id]) return { state: s, earned: 0, repeat: true };
  const pct = total ? Math.round((100 * correct) / total) : 0;
  const earned = Math.round((lesson.xp * pct) / 100);
  return {
    state: {
      ...s,
      completed: { ...s.completed, [lesson.id]: { day: dateKey(now), xp: earned, score: pct } },
    },
    earned,
    repeat: false,
  };
}
export function streak(completed, now = new Date()) {
  const days = new Set(Object.values(completed).map((x) => x.day));
  const day = new Date(now);
  if (!days.has(dateKey(day))) day.setDate(day.getDate() - 1);
  let result = 0;
  while (days.has(dateKey(day))) {
    result++;
    day.setDate(day.getDate() - 1);
  }
  return result;
}
