/*
 * Sanity Studio of the site (T15), served at `/studio`. The client edits the content that is
 * published (`production`); the items exist in code, so creating or deleting one is off.
 */
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './sanity/schema'

export default defineConfig({
  name: 'default',
  title: 'Conteúdo do site',
  projectId: "39fm6as4",
  dataset: 'production',
  basePath: '/studio',
  plugins: [structureTool()],
  schema: { types: schemaTypes, templates: () => [] },
  document: {
    actions: (anteriores) =>
      anteriores.filter((a) => a.action !== 'delete' && a.action !== 'duplicate'),
  },
})
