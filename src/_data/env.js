// NOINDEX=true (version de test) ajoute la balise noindex sur toutes les pages.
// RACINE = dossier où le site est servi ("/site-cabinet/" sur GitHub Pages, "/" sur OVH), utile à la page 404.
module.exports = { noindex: process.env.NOINDEX === "true", racine: process.env.RACINE || "/" };
