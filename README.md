# Site du Cabinet chiropratique de Lamballe · version 5

- **Modifier les textes et photos :** https://app.pagescms.org → dépôt `site-cabinet`.
- **Version de test :** publiée à chaque enregistrement, cachée de Google (`.github/workflows/deploy.yml`).
- **Site définitif :** onglet *Actions* → *Publier sur OVH* → *Run workflow*. Rien ne part sur OVH tout seul.
- **Revenir en arrière :** même bouton, en indiquant l'ancienne version (numéro de commit).
- **Contenus :** `src/_data/*.json` (pages et réglages), `src/motifs/*.md` (pages motifs), photos dans `src/img/`.
- **Mise en page :** `src/_includes/`, `src/*.njk`, `src/css/` (non modifiable depuis Pages CMS).
- **Tester en local :** `npm install` puis `npm start` (http://localhost:8080).
- **Contrôler :** `npm run build` puis `node outils/verifier.js definitif`.

## Ajouter le portrait et le mot de Mélanie

Pages CMS → *Le cabinet et la praticienne* → champs *Portrait* et *Mot de Mélanie*. Tant qu'ils sont vides, rien ne s'affiche.

## Première mise en ligne sur OVH

1. Commander le domaine et l'hébergement au nom de Mélanie, activer le certificat SSL.
2. Créer les 3 secrets GitHub : `OVH_HOTE`, `OVH_UTILISATEUR`, `OVH_MOT_DE_PASSE`. Ne jamais les écrire dans un fichier.
3. Remplir *Adresse du site en ligne* dans les Réglages.
4. Lancer *Publier sur OVH*, contrôler le site, puis dépublier GitHub Pages (Settings → Pages).
