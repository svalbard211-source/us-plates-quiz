# US License Plates Quiz

**English** · [Français](#français)

![Screenshot](docs/screenshot.jpg)

A small, free quiz to learn the license plates of the US states. Useful for GeoGuessr players, road-trippers, or anyone curious.

- **Map mode**: a plate is shown, click its state on the map. Small eastern states also have buttons under the map. Keyboard works too (Tab, Enter).
- **4 choices mode**: pick the right state among four (easier, good on phones).
- **Study mode**: all plates side by side, with a search box.
- **Blur text** option: hides the state name on the plate, so you learn colors and designs.
- Replay only your mistakes at the end of a round.
- English and French. No account, no tracking, no ads. Works offline.

## Play

Open `index.html` in any browser (double-click it). That's it: no install, no server.

It also works as-is on GitHub Pages (Settings → Pages → deploy from branch `main`, folder `/`).

## Images and licenses

Every plate photo comes from [Wikimedia Commons](https://commons.wikimedia.org/) and keeps its own free license
(CC0, public domain, CC BY or CC BY-SA). The full list with authors and links is in [CREDITS.md](CREDITS.md)
and on the **Credits** tab of the quiz. The map is [Blank US Map (states only).svg](https://commons.wikimedia.org/wiki/File:Blank_US_Map_(states_only).svg) (CC0).

48 of 51 (50 states + DC) have a plate today. **Alabama, Nebraska and Wyoming** are still missing because no recent
standard plate with a free license was found on Commons. They still appear on the map as wrong answers.
Plate designs change: the quiz shows recent designs, not every variant.

The code is under the MIT license ([LICENSE](LICENSE)).

## Add or change a plate

You need Node 20+ and Python 3 with Pillow (`pip install pillow`).

1. `node tools/fetch.mjs` downloads the base set into `out/` (plates, map, license info). It is slow on purpose (Wikimedia rate limits). Do it once.
2. Find a free image on Wikimedia Commons. Put its exact file name in a file `extra.json`, for example
   `{"Wyoming": ["Some Wyoming plate.jpg"]}`, then run `node tools/fetch.mjs extra.json`.
3. `node tools/build-data.mjs out` rebuilds `data.js`, `img/` and `CREDITS.md`.
4. `python3 tools/optimize-images.py` shrinks the images.
5. `node tools/check.mjs` checks that every image exists and has a free license.

Contributions welcome, especially Alabama, Nebraska and Wyoming.

---

## Français

Un petit quiz gratuit pour apprendre les plaques d'immatriculation des États américains. Pratique pour GeoGuessr, un road trip, ou par curiosité.

- **Mode carte** : une plaque s'affiche, cliquez sur son État dans la carte. Les petits États de l'Est ont aussi des boutons sous la carte. Marche au clavier (Tab, Entrée).
- **Mode 4 choix** : choisissez le bon État parmi quatre (plus facile, pratique sur téléphone).
- **Mode réviser** : toutes les plaques côte à côte, avec une recherche.
- Option **flouter le texte** : cache le nom de l'État sur la plaque, pour apprendre les couleurs et les dessins.
- À la fin d'une manche, rejouez seulement vos erreurs.
- En français et en anglais. Sans compte, sans pistage, sans pub. Marche hors ligne.

### Jouer

Ouvrez `index.html` dans un navigateur (double-clic). C'est tout : rien à installer, pas de serveur.

Ça marche aussi tel quel sur GitHub Pages (Settings → Pages → branche `main`, dossier `/`).

### Images et licences

Chaque photo de plaque vient de [Wikimedia Commons](https://commons.wikimedia.org/) et garde sa propre licence libre
(CC0, domaine public, CC BY ou CC BY-SA). La liste complète avec auteurs et liens est dans [CREDITS.md](CREDITS.md)
et dans l'onglet **Crédits** du quiz. La carte est [Blank US Map (states only).svg](https://commons.wikimedia.org/wiki/File:Blank_US_Map_(states_only).svg) (CC0).

48 sur 51 (50 États + DC) ont une plaque. **Alabama, Nebraska et Wyoming** manquent encore : aucune plaque récente
sous licence libre n'a été trouvée sur Commons. Ils restent sur la carte comme mauvaises réponses possibles.
Les plaques changent : le quiz montre des modèles récents, pas toutes les variantes.

Le code est sous licence MIT ([LICENSE](LICENSE)).

### Ajouter ou changer une plaque

Il faut Node 20+ et Python 3 avec Pillow (`pip install pillow`).

1. `node tools/fetch.mjs` télécharge la base dans `out/` (plaques, carte, licences). C'est lent exprès (limites de Wikimedia). Une seule fois.
2. Trouvez une image libre sur Wikimedia Commons. Mettez son nom exact dans un fichier `extra.json`, par exemple
   `{"Wyoming": ["Some Wyoming plate.jpg"]}`, puis lancez `node tools/fetch.mjs extra.json`.
3. `node tools/build-data.mjs out` refait `data.js`, `img/` et `CREDITS.md`.
4. `python3 tools/optimize-images.py` réduit les images.
5. `node tools/check.mjs` vérifie que chaque image existe et a une licence libre.

Les contributions sont bienvenues, surtout pour Alabama, Nebraska et Wyoming.
