# Architecture

## Jeu partagé

`packages/game/src/lessons.js` et les catalogues d’atelier et de révision décrivent les activités, indépendamment du rendu. `player-progress.js` calcule les XP, vérifie les sauvegardes et établit les classements. Une activité ne rapporte pas deux fois des XP. Voir l’exemple d’une révision avant de répondre ou la solution d’un exercice avant de l’exécuter annule le premier gain, sans rendre l’activité inutilisable.

Le chemin des exercices est le même sur les deux plateformes :

1. L’éditeur garde les réponses comme du texte, séparé du pseudocode.
2. `atelier-engine.js` assemble le programme et exécute les cas de référence.
3. `engine/expression.js` analyse les expressions, `engine/program.js` les instructions et blocs, `engine/runtime.js` exécute les instructions. `engine/values.js` porte les contraintes sur les valeurs.
4. Les composants de résultats affichent l’entrée, l’attendu, l’obtenu et la trace. Le moteur ne lance jamais du JavaScript fourni par un apprenant. Les limites d’étapes, de profondeur et de sortie empêchent les boucles sans fin de bloquer la session.

## Frontends

- Web : la navigation se trouve dans `apps/web/src/navigation/`. Les fichiers de page et les composants de jeu sont regroupés dans `features/`. Les éléments visuels et l’adaptation de la saisie sont dans `ui/`.
- Mobile : `apps/mobile/src/App.jsx` relie les écrans. `navigation/` gère le retour matériel Android et les onglets. `state/` isole les sauvegardes, les réactions audio et la préférence de mouvement. Le profil local est chargé avant l’affichage ; les écritures sont ordonnées pour empêcher un ancien brouillon d’en écraser un nouveau.
- Les deux plateformes chargent les mêmes identifiants de personnages. Les anciens identifiants stockés (par exemple `amina26`) restent valides : ils sont distincts des noms de fichiers.

## Ressources et modifications

Modifier `packages/media/artwork.json` quand une illustration est ajoutée ou renommée. Lancer `node scripts/generate-media.mjs` pour actualiser les références statiques nécessaires à Metro, puis `npm run assets:check`. Vite lit le même catalogue. Les crédits audio figurent dans `docs/licences`, et ne prennent aucune place dans les écrans de jeu.

Pour ajouter un exercice, compléter un catalogue et ses cas de référence, puis lancer les tests avant de changer l’interface. Pour une amélioration de comportement propre à une seule plateforme, modifier l’adaptateur ou le composant local, pas le moteur.
