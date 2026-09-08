# Vérification V1 — 8 septembre 2026

## Preuves locales

- Machine : Mac, MacBook Pro M5 Pro ; dossier confirmé `/Users/JOB/#DEV/02-apps/GroceryNanny`.
- Aucun dépôt initial. Dépôt indépendant créé sur `m5/grocerynanny-v1` ; aucun fichier source historique remplacé.
- 10 tests Node réussis (`node --test tests/*.test.mjs`) : 46 articles / 16 références, montants confirmés et potentiels, refus de données incohérentes, exclusion des incertains de la réclamation, neuf langues / 87 clés, contrat API multipart, erreurs, délai, annulation et validation Worker.
- Navigateur intégré Codex : page réellement ouverte et inspectée visuellement en 390 × 844 (mobile), 320 × 740 et 1440 × 1000 (desktop).
- Neuf langues essayées en largeur 320 px avec le rapport affiché : largeur document = largeur viewport, aucun bouton visible sous 44 px de haut. Le tableau défile horizontalement dans son conteneur.
- Facture PDF de test sélectionnée ; CHECK reste désactivé sans photo. Deux images sélectionnées via galerie multiple : miniatures présentes, CHECK activé, rapport de 46 articles obtenu immédiatement en mode démo.
- Réclamation générée, texte modifié puis copié. Contenu du presse-papier relu. `.txt` téléchargé et contenu relu sur disque. L’événement de téléchargement de l’outil navigateur a expiré, mais le fichier était bien téléchargé.
- Choix JP conservé après rechargement ; documents et rapport absents après rechargement. Fichier `.txt` refusé comme facture avec erreur visible.
- Bouton caméra ouvre le sélecteur sur desktop, input `capture="environment"` présent. Pas de test matériel iPhone/Android.
- Banc local API séparé (données fictives, aucune Vision) : champs invoice/images[]/language reçus ; progression indéterminée visible pendant la requête ; CHECK désactivé durant l’analyse ; durée mesurée 4 s et non la valeur 31 du jeu de données.
- Annulation testée : formulaire de nouveau utilisable, aucun résultat affiché.
- HTTP 501 : message explicite « analyse IA pas encore activée », aucune démo de secours.
- Réponse avec montant volontairement incohérent : erreur visible, aucun rapport.
- Rapport entièrement conforme : bouton de réclamation absent. Remise à zéro testée : facture/photos retirées et CHECK désactivé.

## Limites

- Aucune IA réelle, aucun déploiement Worker, aucune mesure de fiabilité de reconnaissance.
- HEIC dépend du navigateur ; conversion non fournie et non testée sur appareil HEIC réel.
- Manifest et service worker fournis ; installation écran d’accueil iOS/Android non testée sur matériel.
- Contraste et focus conçus explicitement ; pas de certification WCAG ni essai complet avec lecteur d’écran.
- Le banc de test API et les fichiers de test navigateur ne sont pas publiés.

## Publication

Le commit, le push et l’état GitHub Pages sont vérifiés séparément à la livraison. La page publique conserve `API_ENDPOINT = ''` et le bandeau MODE DÉMO.
