# Portfolio Funappi

Le portfolio de mes applis : une grille d'accueil, puis l'univers de chaque appli avec sa vidéo, ses captures et ses couleurs.

**[Ouvrir le portfolio](https://funappi.github.io/Portfolio/)**

Le site est fait en HTML, CSS et JavaScript, sans dépendance ni étape de build. Il suffit de le servir tel quel.

## Ajouter un projet avec l'éditeur

L'éditeur privé est à l'adresse https://funappi.github.io/Portfolio/editeur/ (lien volontairement absent du site, page non indexée).

1. Au premier passage, colle une clé GitHub *fine-grained* (la page explique comment la créer : organisation `funappi`, dépôt `Portfolio`, *Contents* et *Actions : Read and write*). Elle reste uniquement dans ton navigateur ; « Oublier la clé » l'efface.
2. **+ Nouveau**, choisis un dépôt ou colle son lien, puis **Tout faire automatiquement** : l'éditeur lit le dépôt, l'IA écrit les textes FR/EN (clé Groq), le robot photographie et filme l'appli en ligne (`.github/workflows/robot.yml`, 2 à 3 minutes), puis tu coches les captures à garder.
   - Vidéo : robot par défaut, sinon montage des captures (Chrome ou Edge), sinon « Vidéo en préparation ». Les trois restent au choix dans la fiche.
   - Une appli qui n'est pas en ligne ne peut pas être filmée : ajoute tes captures, le montage prend le relais.
3. Ajoute ou remplace l'icône, la vidéo (MP4) et les captures avec les boutons ou en glissant les fichiers depuis l'explorateur. Les images sont réduites dans le navigateur et l'affiche est tirée de la vidéo.
4. Écris en français, puis **FR → EN** propose l'anglais avec ta clé Groq (menu « Clés »).
5. **Disposition de la grille** : glisse les cases, choisis leur taille, ou **Mélanger** jusqu'à ce que ça te plaise. La grille ne laisse jamais de trou, sur ordinateur comme sur téléphone (`js/layout.js`).
6. **Aperçu de la fiche**, puis **Enregistrer et publier** : un seul commit sur `main`, le site se met à jour en 1 à 2 minutes. Tant que tu n'as pas publié, un brouillon est gardé dans le navigateur.

## Modifier le contenu à la main

Tout le texte est dans `js/data.js` :

- `SITE.email` et `SITE.linkedin` : remplis-les pour qu'ils s'affichent dans le contact.
- `APPS` : une entrée par appli (nom, textes FR/EN, couleurs, technos, liens, taille de la case dans la grille).
  - `size` : `big` (2×2), `wide` (2×1), `tall` (1×2) ou `sm` (1×1). L'ordre des entrées est l'ordre de la grille ; si une taille laisserait un trou, la case est déplacée ou ajustée automatiquement.
  - `colors` : `[fond profond, couleur principale, couleur 2, couleur 3]`. Elles colorent le bokeh et l'univers de l'appli.
  - `media` : `real` (vraie vidéo), `preview` (montage de captures en attendant une vidéo) ou `none` (rien encore).
  - `effort` (1 à 10), `start` (date de début) et `useful` (1 à 10) : servent aux tris « Plus chronophage », « Plus récent » et « Plus utile ».
  - `floats` : numéros des captures qui flottent autour de la carte vidéo.
  - `page` : la case ouvre une page à part au lieu d'un univers (ex. `freeflix/`).
  - `parent` : la fiche n'a pas de case, elle est présentée dans la page de la case indiquée (ex. Watchlist et Autoplay dans `freeflix`). La page `freeflix/` lit ses textes et captures dans les mêmes fiches.

## Remplacer ou ajouter une vidéo

Chaque appli a son dossier `media/<id>/` :

| Fichier | Rôle |
|---|---|
| `loop.mp4` | boucle muette de 10 à 15 s, lue dans la carte 3D |
| `demo.mp4` | démo plus longue, ouverte avec « Voir la démo » |
| `poster.jpg` | image affichée avant la lecture et dans la grille |
| `shots/01.jpg`… | captures de la galerie |
| `icon.svg` | icône de l'appli |

Pour une nouvelle vidéo enregistrée à l'écran, cette commande ffmpeg en fait une boucle légère (ici de la seconde 5 à la seconde 17) :

```bash
ffmpeg -ss 5 -t 12 -i enregistrement.mp4 -vf "scale=1280:-2,fps=30" -c:v libx264 -preset veryfast -crf 28 -pix_fmt yuv420p -movflags +faststart -an media/<id>/loop.mp4
```

Ensuite, passe `media` à `"real"` dans `js/data.js`. Si tu changes les captures ou le format d'une vidéo, mets aussi à jour `js/media.js` (dimensions de chaque fichier).

## Mettre en ligne sur GitHub Pages

Le site est publié depuis ce dépôt (`funappi/Portfolio`) : dans *Settings > Pages*, branche `main`, dossier `/ (root)`. Chaque push sur `main` le met à jour.

Il est en ligne à l'adresse https://funappi.github.io/Portfolio/.

## Effets

- Mode **Max** : bokeh WebGL, curseur personnalisé, carte 3D qui suit la souris, cases floues qui deviennent nettes au survol.
- Mode **Léger** : bokeh en CSS, sans curseur ni inclinaison. Il s'active tout seul sur téléphone, sur écran tactile ou si l'appareil demande moins d'animations. Le bouton « Effets » permet de changer à tout moment.

Polices : Inter et Inter Display (licence SIL Open Font License 1.1, texte dans [`fonts/OFL.txt`](fonts/OFL.txt)), hébergées avec le site.

## Licence

Ce projet est distribué sous la licence [PolyForm Noncommercial 1.0.0](LICENSE) : utilisation, modification et partage libres pour tout **usage non commercial**.

**Usage commercial : contacte-moi pour une licence séparée** — [Funappi](https://github.com/funappi).

Les polices du dossier `fonts/` gardent leur propre licence (SIL Open Font License 1.1).

Made by [Funappi](https://github.com/orgs/funappi/repositories)
