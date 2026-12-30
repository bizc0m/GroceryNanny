# GroceryNanny — V1

**PHOTO + FACTURE → CHECK**. La Nanny qui surveille tes courses.

Web-app mobile-first HTML / CSS / JavaScript natif, sans framework, sans dépendance de production et sans build obligatoire.

## Statut et fonctionnement

La V1 livrée est une **démonstration fonctionnelle du parcours**, pas un moteur IA. Choisir une facture PDF/image, ajouter une ou plusieurs photos, puis CHECK affiche un jeu fictif de 46 articles / 16 références. Les fichiers choisis ne sont ni analysés ni envoyés en mode démo. Une facture réelle ne changera donc pas le résultat.

Le rapport présente 14 références conformes, 1 manquant, 1 incertain, 2,17 € à réclamer dans l’exemple et 5,95 € potentiels incluant l’incertain. Ce potentiel n’est pas un montant confirmé. Le texte de réclamation exclut l’incertain et porte la mention démo. Il est modifiable, copiable et téléchargeable, sans envoi automatique.

Le temps manuel estimé est de 46 × 10 = 460 secondes. Le temps de 31 secondes et le gain de 429 secondes sont **des valeurs de démonstration**, sans attente artificielle. Avec une API, le temps affiché est mesuré côté navigateur, du début de la requête jusqu’au traitement de la réponse.

## Lancement local

```sh
cd /Users/JOB/#DEV/02-apps/GroceryNanny
python3 -m http.server 8765 --bind 127.0.0.1
```

Ouvrir <http://127.0.0.1:8765/>. Ne pas ouvrir directement `index.html` en `file://` : les modules JS nécessitent HTTP(S).

## Fichiers

- `index.html`, `css/app.css` : parcours mobile, synthèse, tableau, réclamation et section Premium futur.
- `js/app.js` : fichiers en mémoire, interactions, chronomètre, rapport, presse-papier et export.
- `js/i18n.js` : 87 clés centralisées, neuf langues FR/EN/DE/IT/ES/PT/NL/KO/JP. JP utilise le code normalisé `ja`. Détection navigateur puis préférence `localStorage`.
- `js/api.js` : unique `runCheck(invoiceFile, groceryImages, language)`, annulation, délai de 90 s et aucune démo de secours en cas d’échec API.
- `js/report.js` : validation des résultats, cohérence des quantités/totaux, calculs monétaires et génération de réclamation.
- `js/config.js` : API, soutien, limites et prix indicatifs.
- `js/demo.js` : données entièrement fictives.
- `assets/logo.png` : copie intacte du logo officiel existant. Icônes carrées 192/512 dérivées sans recadrage. Les visuels sources et le dossier `Content` restent locaux, ignorés par Git.
- `worker/` : squelette Cloudflare, pas de Vision activée.
- `manifest.webmanifest`, `sw.js`, `.nojekyll` : installation PWA, cache public de l’interface et hébergement statique.
- `tests/` : tests du contrat, calculs, réclamation, traductions et routes Worker.

## GitHub Pages

Dépôt prévu : <https://github.com/bizc0m/GroceryNanny>.
Page prévue : <https://bizc0m.github.io/GroceryNanny/>.

Publier la racine de la branche `m5/grocerynanny-v1` via **Settings → Pages → Deploy from a branch**. Tous les chemins de ressources sont relatifs pour fonctionner dans `/GroceryNanny/`. Le logo et l’URL Open Graph sont configurés pour cette destination. Aucun build n’est nécessaire. La publication ne contient aucune facture ni photo privée.

## Brancher l’API

Modifier uniquement l’URL publique `API_ENDPOINT` dans `js/config.js` après implémentation du moteur. Laisser vide pour la démo.

```js
export const API_ENDPOINT = 'https://votre-worker.workers.dev/check';
```

`POST multipart/form-data` : `invoice`, une ou plusieurs clés `images[]`, `language`. Laisser le navigateur ajouter le boundary. Réponse JSON structurée comme dans `js/demo.js` : `order`, `summary`, `products`. Les quantités sont des unités commerciales (un pack facturé = une unité). Le nombre de références comprend toutes les lignes du rapport, y compris un éventuel surplus hors facture avec `expected: 0`.

Statuts : `ok`, `missing`, `surplus`, `wrong`, `uncertain`. `detected: null` signifie non dénombrable, uniquement pour `uncertain`. Un `wrong` signifie que toute la ligne attendue est remplacée par le mauvais produit ; `detected` compte les produits de substitution. Pour un remplacement partiel, le backend doit séparer les sous-lignes et ajuster les références. Réclamer une ligne `wrong` entière n’est correct que sous ce contrat.

Le frontend refuse les totaux incohérents. Le montant confirmé est la somme des manquants et mauvais produits, arrondie au centime par ligne. `potential_claim` inclut ce montant et peut ajouter un risque associé aux seules lignes incertaines. Les corrections financières sans produit associé ne sont pas prises en charge dans le contrat V1 ; ne pas inventer une ligne pour les représenter.

L’API doit retourner `summary.manual_time_seconds = commercial_items * 10`. Elle renseigne `check_time_seconds` mais le frontend le remplace par la mesure réelle de la requête. Le protocole ne fournit pas de progression par étape : la barre est indéterminée, les étapes ne se cochent pas artificiellement.

## Limites et sécurité

- Démo uniquement tant que le backend Vision n’existe pas ; le squelette Worker retourne explicitement HTTP 501.
- 12 photos maximum, 10 Mio par fichier et 20 Mio au total. Le navigateur peut ne pas décoder HEIC : un message remplace l’aperçu. Aucune conversion HEIC/PDF côté client.
- Le bouton caméra utilise `capture="environment"` ; le système mobile choisit le comportement. La caméra matérielle iPhone/Android nécessite une vérification sur appareil réel.
- Les fichiers et rapports restent en mémoire jusqu’au rechargement ou à « Recommencer ». Aucun historique ni stockage de documents. Seule la langue est persistée.
- Le service worker ne conserve que les ressources publiques explicitement autorisées, jamais les POST, fichiers choisis ou rapports. Le CHECK réel nécessite une connexion. Une version mise à jour du cache doit changer son identifiant ; fermer les anciens onglets pour activer une mise à jour.
- Aucun secret dans le front. Le Worker futur doit limiter les abus, vérifier le contenu réel des fichiers, plafonner les coûts, gérer la confidentialité et le fournisseur. Le contrôle CORS ne remplace pas une authentification.
- Le contenu API est rendu avec `textContent`, jamais injecté en HTML. Les redirections API sont refusées.
- Copier utilise le presse-papier sécurisé ; en cas de refus, sélectionner le texte ou télécharger `.txt`.
- Support masqué si `SUPPORT_URL` est vide. Aucun paiement. Tarifs indicatifs dans `pricing` : 9,90 €/an, 50 CHECKS, recharge 50 CHECKS à 2,99 €.

## Vérifications reproductibles

Node.js 22 ou plus récent, sans installation de dépendance :

```sh
node --test tests/*.test.mjs
```

Les vérifications navigateur sont consignées dans `VERIFICATION.md`, avec leurs limites. Elles couvrent un vrai navigateur automatisé et une inspection visuelle ; elles ne valent pas essai de la caméra physique.

## Roadmap

- **V1** : front GitHub Pages, upload local facture/photos, démo explicite, rapport, temps estimé et réclamation.
- **V2** : Worker Vision réel, crédits et historique minimal.
- **V3** : Proof Mode, compte, dossier de preuve, export PDF et Premium.

## Sources techniques

Consultées le 8 septembre 2026 : [GitHub Pages API](https://docs.github.com/en/rest/pages/pages), [Cloudflare multipart POST](https://developers.cloudflare.com/workers/examples/read-post/), [service workers MDN](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers). Aucun code tiers embarqué. Outils de contrôle externes : Node.js, Playwright (Apache-2.0) et Sharp (Apache-2.0, génération des icônes seulement).

## Guide des interfaces

Les rubriques sous le titre présentent le fonctionnement et les informations pratiques.

![Consulter la fiche produit](docs/screenshots/accueil/consulter-la-fiche-produit-0eb547.png)

[Consulter le guide · 1 vue](docs/guide-interfaces.md)
