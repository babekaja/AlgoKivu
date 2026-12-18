# AlgoKivu

Jeu d’initiation à l’algorithmique en français. Le projet contient une application React pour le navigateur et une application React Native pour Android et iOS. Les deux utilisent le même cours et le même moteur de pseudo-code.

- [Jouer sur le Web](https://algokivu.vercel.app/)
- [Télécharger l’APK Android signé](https://algokivu.vercel.app/download/AlgoKivu.apk)

## Démarrer

Prérequis : Node.js 22 LTS (22.13 au minimum) ou Node.js 24 LTS, npm, et Expo Go compatible avec le SDK 58 sur le téléphone. Il n’y a ni compte, ni serveur de données, ni clé à configurer.

```bash
npm ci
npm run dev:web
```

Ouvre l’adresse affichée par Vite. Pour commencer sur Android ou iOS, depuis la même racine :

```bash
npm run dev:mobile
```

1. Mets ton téléphone et l’ordinateur sur le même Wi-Fi.
2. Sur Android, scanne le QR depuis Expo Go. Sur iPhone, utilise l’appareil photo puis ouvre le lien dans Expo Go.
3. Si le Wi-Fi empêche les appareils de communiquer, essaye `npm run dev:mobile -- --tunnel`. Le tunnel nécessite Internet et Expo peut demander son outil de tunnel.

Le SDK choisi correspond à la [version d’Expo Go documentée par Expo](https://expo.dev/go). Si Expo Go signale un autre SDK, suis le diagnostic affiché plutôt que de modifier les versions une par une. Il n’est pas nécessaire d’installer Android Studio, Xcode ou de créer un compte Expo pour le lancement sur le réseau local.

## Les dossiers

| Dossier          | Contenu                                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------------------------- |
| `apps/web`       | Interface React, routage par URL, stockage navigateur, build Vite et version HTML autonome                 |
| `apps/mobile`    | Interface React Native, navigation Android/iOS, clavier et zones sûres, stockage AsyncStorage              |
| `packages/game`  | 8 leçons, 44 défis de code, 42 phrases de révision, règles d’XP, profils, classement et interpréteur borné |
| `packages/media` | Illustrations WebP et audios communs, avec un catalogue unique de ressources                               |
| `docs`           | Architecture, droits des ressources et résultats des vérifications                                         |

Dans les deux applications, les interfaces sont rangées par fonctionnalité : apprentissage, atelier, révision et profils. Sur mobile, l’accueil guidé, les champs et l’éditeur sont des composants React Native, pas des pages chargées dans une WebView.

## Données et stockage

- Les profils, brouillons, XP et le classement sont locaux à un appareil. Une autre installation ne les récupère pas automatiquement, et le Web ne synchronise pas avec Expo.
- Le Web reprend l’ancienne progression s’il est servi à la même adresse et dans le même navigateur. Changer d’adresse (par exemple du site en ligne à `localhost`) change l’espace de stockage.
- Les médias et les exercices ne font aucun appel à un serveur de contenu. Expo Go a besoin d’accéder à Metro au lancement pour charger le projet. L’HTML autonome, lui, peut être ouvert sans serveur après sa génération ; selon le navigateur, la sauvegarde des fichiers locaux peut être restreinte.

## Vérifier et construire

```bash
npm run lint
npm run format:check
npm run assets:check
npm test
npm run build:web
npm run build:mobile
npm run check:mobile
npm run build:offline
npm run doctor -w @algokivu/mobile
```

- Web : `apps/web/dist/client/index.html` (publier le dossier entier).
- Web autonome : `apps/web/dist/offline/AlgoKivu.html`.
- Expo : `apps/mobile/dist/` contient les bundles de validation Android/iOS. Ce ne sont ni un APK ni un IPA. Le QR d’Expo Go provient de `npm run dev:mobile`, pas de ce dossier.
- Tests Web visuels : après `npm run build:offline`, lancer `npx playwright install chromium`, puis depuis `apps/web` : `node scripts/qa-responsive.mjs` et `node scripts/qa-typing.mjs`.

L’archive contient le code et le verrou npm. Elle ne contient ni anciens projets, ni dépendances installées, ni compilation, ni secret.
