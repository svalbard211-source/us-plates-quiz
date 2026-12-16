# Quiz des plaques américaines : guide complet

## Modes et options

- **Mode carte** : une plaque s'affiche, cliquez sur son État dans la carte. Les petits États de l'Est ont aussi des boutons sous la carte. Marche au clavier (Tab, Entrée).
- **Mode 4 choix** : choisissez le bon État parmi quatre (plus facile, pratique sur téléphone).
- **Mode réviser** : toutes les plaques côte à côte, avec une recherche.
- Option **flouter le texte** : cache le nom de l'État sur la plaque, pour apprendre les couleurs et les dessins.
- À la fin d'une manche, rejouez seulement vos erreurs.
- En français et en anglais. Sans compte, sans pistage, sans pub. Marche hors ligne.

## Jouer

Ouvrez `index.html` dans un navigateur (double-clic). C'est tout : rien à installer, pas de serveur.

Ça marche aussi tel quel sur GitHub Pages (Settings → Pages → branche `main`, dossier `/`).

## Images et licences

Chaque photo de plaque vient de [Wikimedia Commons](https://commons.wikimedia.org/) et garde sa propre licence libre
(CC0, domaine public, CC BY ou CC BY-SA). La liste complète avec auteurs et liens est dans [CREDITS.md](../CREDITS.md)
et dans l'onglet **Crédits** du quiz. La carte est [Blank US Map (states only).svg](https://commons.wikimedia.org/wiki/File:Blank_US_Map_(states_only).svg) (CC0).

48 sur 51 (50 États + DC) ont une plaque. **Alabama, Nebraska et Wyoming** manquent encore : aucune plaque récente
sous licence libre n'a été trouvée sur Commons. Ils restent sur la carte comme mauvaises réponses possibles.
Les plaques changent : le quiz montre des modèles récents, pas toutes les variantes.

Le code est sous licence MIT ([LICENSE](../LICENSE)).

## Ajouter ou changer une plaque

Il faut Node 20+ et Python 3 avec Pillow (`pip install pillow`).

1. `node tools/fetch.mjs` télécharge la base dans `out/` (plaques, carte, licences). C'est lent exprès (limites de Wikimedia). Une seule fois.
2. Trouvez une image libre sur Wikimedia Commons. Mettez son nom exact dans un fichier `extra.json`, par exemple
   `{"Wyoming": ["Some Wyoming plate.jpg"]}`, puis lancez `node tools/fetch.mjs extra.json`.
3. `node tools/build-data.mjs out` refait `data.js`, `img/` et `CREDITS.md`.
4. `python3 tools/optimize-images.py` réduit les images.
5. `node tools/check.mjs` vérifie que chaque image existe et a une licence libre.

Les contributions sont bienvenues, surtout pour Alabama, Nebraska et Wyoming.
