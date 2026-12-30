const path = require('path');

/**
 * 1997 theme: same content, GeoCities looks.
 *
 * Enabled only when the site is built with DOCS_1997=true (see docusaurus.config.js).
 * Readers can go back to the regular design at any time (Start menu > Back to 2027).
 * All the styles are scoped to html[data-era="1997"].
 */
module.exports = function ninetiesPlugin() {
  return {
    name: 'nineties',

    getClientModules() {
      return [
        path.resolve(__dirname, './theme.css'),
        path.resolve(__dirname, './client.js'),
      ];
    },

    // Set the attribute before the first paint, so the regular design never flashes.
    injectHtmlTags() {
      return {
        headTags: [
          {
            tagName: 'script',
            innerHTML:
              '(function(){var e="1997";try{e=localStorage.getItem("strapi-era")||e}catch(_){}if(e==="1997")document.documentElement.dataset.era="1997"})();',
          },
        ],
      };
    },
  };
};
