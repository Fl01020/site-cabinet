// Adresse propre même si le nom saisi contient des accents, des espaces ou des majuscules.
const slugify = require("@sindresorhus/slugify").default || require("@sindresorhus/slugify");
module.exports = {
  layout: "motif.njk",
  tags: "motifs",
  permalink: (d) => `${slugify(d.page.fileSlug, { decamelize: false, customReplacements: [["'", "-"], ["’", "-"]] })}.html`,
};
