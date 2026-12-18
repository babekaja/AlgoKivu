# Validation d’AlgoKivu

## Contrôles réalisés

| Vérification                                      | Résultat                                                                                                                         |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| ESLint, Prettier, cohérence du catalogue d’images | Réussis                                                                                                                          |
| Build Web et HTML autonome                        | Réussis                                                                                                                          |
| Tests automatisés Web et moteur partagé           | 32 tests réussis ; 147 cas de pseudo-code couvrent les 44 défis                                                                  |
| Vérification Web dans Chromium                    | 1 248 états sur six dimensions de 320 × 568 à 1440 × 900 ; aucun débordement horizontal ni erreur d’exécution                    |
| Saisie Web                                        | 24 scénarios : saisie dans le prénom, une case de code, une phrase et le profil ; focus conservé, aucun saut, brouillon rechargé |
| Expo Doctor                                       | 20 contrôles sur 20                                                                                                              |
| Expo Go / Metro                                   | Manifeste de développement reconnu pour Android et iOS, SDK 58                                                                   |
| Export Expo Android et iOS                        | Les deux bundles Hermes ont été générés ; chacun référence 98 ressources présentes dans l’export                                 |

## Vérification restant à faire sur un téléphone

Les bundles et le serveur de développement sont vérifiés, mais cette livraison n’a pas été ouverte depuis un iPhone ou un téléphone Android réel. Le Web a été vérifié à des dimensions simulées. Pour une recette sur téléphone :

1. Ouvrir le QR d’Expo Go, traverser les cinq étapes et choisir un personnage.
2. Dans l’atelier, compléter « Ton premier programme » avec `"Bonjour Bukavu"`. Le résultat doit être « Tous les cas passent ! » et afficher +15 XP au premier succès seulement.
3. Essayer une autre case plus bas, ouvrir le clavier et vérifier que la saisie et le brouillon restent stables.
4. Passer au cahier, terminer une phrase et vérifier le total dans Classement.
5. Créer un deuxième profil, revenir au premier et relancer Expo Go. Vérifier que l’avatar, les brouillons et les XP restent séparés.
6. Tester les zones sûres, le clavier et les réactions audio/haptiques sur l’appareil. La lecture et la vibration peuvent dépendre des réglages système.

Rien n’a été publié sur le Play Store, l’App Store ou le site Web privé existant.
