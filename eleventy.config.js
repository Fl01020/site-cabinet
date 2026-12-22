// Génération du site du Cabinet chiropratique de Lamballe.
// Les textes et photos se modifient dans Pages CMS (fichiers src/_data/*.json et src/motifs/*.md).
// La mise en page est dans src/_includes/ : elle n'est pas modifiable depuis Pages CMS.
const fs = require("node:fs");
const path = require("node:path");
const { default: Image, generateHTML } = require("@11ty/eleventy-img");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/fonts": "fonts" });
  eleventyConfig.addPassthroughCopy({ "src/js": "js" });
  // Seuls les logos et l'icône sont publiés tels quels : les photos passent par la version réduite.
  eleventyConfig.addPassthroughCopy({ "src/img/{favicon,logo,logo-380,logo-mark}.png": "img" });
  eleventyConfig.addPassthroughCopy({ "src/.nojekyll": ".nojekyll" });

  // "06 14 67 93 82" -> "+33614679382"
  eleventyConfig.addFilter("tel", (n) => {
    const d = String(n || "").replace(/\D/g, "");
    return d.startsWith("0") ? "+33" + d.slice(1) : "+" + d;
  });
  // Texte pour <title> et les balises meta : décode puis ré-échappe une seule fois.
  eleventyConfig.addFilter("attr", (s) => {
    let t = String(s || ""), prev;
    do { prev = t; t = t.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">"); } while (t !== prev);
    return t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  });
  eleventyConfig.addFilter("euros", (n) => `${n} €`);
  eleventyConfig.addFilter("urlenc", (s) => encodeURIComponent(s || ""));
  eleventyConfig.addFilter("json", (o) => JSON.stringify(o));
  eleventyConfig.addFilter("trierMotifs", (list) =>
    [...(list || [])].sort((a, b) => (a.data.ordre || 99) - (b.data.ordre || 99))
  );

  // Contrôles avant publication : un message clair vaut mieux qu'un bouton mort en ligne.
  eleventyConfig.on("eleventy.before", () => {
    const r = JSON.parse(fs.readFileSync("src/_data/reglages.json", "utf8"));
    const erreurs = [];
    if (!/^https:\/\/www\.doctolib\.fr\/.+/.test(r.doctolib || "")) erreurs.push("Réglages : le lien Doctolib est vide ou incorrect.");
    if (!/^0\d{9}$/.test(String(r.telephone || "").replace(/\D/g, ""))) erreurs.push("Réglages : le téléphone doit avoir 10 chiffres.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email || "")) erreurs.push("Réglages : l'adresse e-mail est vide ou incorrecte.");
    for (const k of ["tarif_premiere", "tarif_suivi"]) if (!(Number(r[k]) > 0)) erreurs.push(`Réglages : ${k} doit être un nombre.`);
    if (r.adresse_site && !/^https:\/\//.test(r.adresse_site)) erreurs.push("Réglages : l'adresse du site doit commencer par https://");
    if (erreurs.length) throw new Error("PUBLICATION ARRÊTÉE\n- " + erreurs.join("\n- "));
  });

  // Espaces insécables : ni « ? » seul en début de ligne, ni numéro de téléphone coupé en deux.
  eleventyConfig.addTransform("espaces", function (html) {
    if (!(this.page.outputPath || "").endsWith(".html")) return html;
    return html.replace(/(<(?:script|style)[\s\S]*?<\/(?:script|style)>|<[^>]+>)|([^<]+)/g, (tout, balise, texte) =>
      balise || texte
        .replace(/ ([?!:;»€%])/g, "\u00a0$1")
        .replace(/« /g, "«\u00a0")
        .replace(/\b0\d(?: \d\d){4}\b/g, (n) => n.replace(/ /g, "\u00a0"))
        .replace(/(\d) (h|min|heures?|minutes|ans|mois|semaines|jours)\b/g, "$1\u00a0$2"));
  });

  const fichierPhoto = (src) => {
    const rel = String(src).replace(/^\/+/, "");
    return path.join("src", rel.startsWith("img/") ? rel : "img/" + rel);
  };

  // Image montrée quand on partage un lien du site.
  eleventyConfig.addAsyncShortcode("partage", async function (src) {
    const file = src && fs.existsSync(fichierPhoto(src)) ? fichierPhoto(src) : "src/img/logo.png";
    await Image(file, { widths: [1200], formats: ["jpeg"], outputDir: "_site/img/", urlPath: "img/", filenameFormat: () => "partage.jpg" });
    return "img/partage.jpg";
  });

  // Photo responsive : WebP + JPEG en plusieurs largeurs, générés à chaque publication.
  // Le chemin vient de Pages CMS ("/img/photo.jpg" ou "img/photo.jpg").
  eleventyConfig.addAsyncShortcode("photo", async function (src, alt, sizes, opts = {}) {
    if (!src) return "";
    const file = fichierPhoto(src);
    if (!fs.existsSync(file)) {
      // Photo supprimée dans Pages CMS mais encore citée : la page se publie sans elle.
      console.warn(`::warning::Photo introuvable, ignorée : ${src}`);
      return "";
    }
    const meta = await Image(file, {
      widths: opts.widths || [600, 1100, 1600],
      formats: ["webp", "jpeg"],
      outputDir: "_site/img/gen/",
      urlPath: "img/gen/",
      sharpJpegOptions: { quality: 82, progressive: true },
      sharpWebpOptions: { quality: 78 },
    });
    const attrs = {
      alt: alt || "",
      sizes: sizes || "100vw",
      decoding: "async",
    };
    if (opts.priority) attrs.fetchpriority = "high";
    else attrs.loading = "lazy";
    return generateHTML(meta, attrs);
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md"],
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
};
