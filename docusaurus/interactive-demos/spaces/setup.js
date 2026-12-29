// Setup for the spaces demo (scenario.yaml in this folder): brings the demo app back to the state it starts from.
// The spaces, the Recipe and Category entries, and the license must already exist in the app: see the notes of scenario.yaml.

const RECIPE = 'api::recipe.recipe';
const NEW_TITLE = 'Crêpes';

module.exports = async function setup({ api }) {
  // Entries created by a previous capture.
  const { results } = await api.get(`/content-manager/collection-types/${RECIPE}?pageSize=100`);
  for (const entry of results.filter((item) => item.title === NEW_TITLE)) {
    await api.del(`/content-manager/collection-types/${RECIPE}/${entry.documentId}`);
  }

  const { data } = await api.get(`/content-manager/content-types/${RECIPE}/configuration`);
  const { layouts, metadatas, settings } = data.contentType;
  // GET returns a computed `list.mainField` that PUT rejects.
  for (const field of Object.values(metadatas)) delete field.list?.mainField;
  await api.put(`/content-manager/content-types/${RECIPE}/configuration`, {
    layouts: { ...layouts, list: ['id', 'title', 'slug'] },
    metadatas,
    settings,
  });
};
