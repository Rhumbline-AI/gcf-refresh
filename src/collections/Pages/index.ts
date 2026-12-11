import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { AboutMethodology } from '../../blocks/AboutMethodology/config'
import { Archive } from '../../blocks/ArchiveBlock/config'
import { BlueStatement } from '../../blocks/BlueStatement/config'
import { CallToAction } from '../../blocks/CallToAction/config'
import { Capabilities } from '../../blocks/Capabilities/config'
import { Content } from '../../blocks/Content/config'
import { FormBlock } from '../../blocks/Form/config'
import { LogoGrid } from '../../blocks/LogoGrid/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { Methodology } from '../../blocks/Methodology/config'
import { POVArticles } from '../../blocks/POVArticles/config'
import { TeamBios } from '../../blocks/TeamBios/config'
import { Work } from '../../blocks/Work/config'
import { Work2 } from '../../blocks/Work2/config'
import { WorkWithUs } from '../../blocks/WorkWithUs/config'
import { FAQ } from '../../blocks/FAQ/config'
import { FullWidthBackground } from '../../blocks/FullWidthBackground/config'
import { hero } from '@/heros/config'
import formatSlug from '../../utilities/formatSlug'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [hero],
          label: 'Hero',
        },
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              blocks: [
                AboutMethodology,
                BlueStatement,
                CallToAction,
                Capabilities,
                Content,
                FAQ,
                FullWidthBackground,
                MediaBlock,
                Archive,
                FormBlock,
                LogoGrid,
                Methodology,
                POVArticles,
                TeamBios,
                Work,
                Work2,
                WorkWithUs,
              ],
              required: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: 'Content',
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'slug',
      label: 'Slug',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [formatSlug('title')],
      },
    },
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 2000, // Live preview without hammering the DB (100ms caused admin timeouts)
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
