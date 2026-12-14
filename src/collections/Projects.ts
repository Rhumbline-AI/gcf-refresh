import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import formatSlug from '../utilities/formatSlug'
import { revalidateProject, revalidateProjectDelete } from './hooks/revalidateProject'

export const Projects: CollectionConfig = {
  slug: 'projects',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['title', 'slug', 'updatedAt'],
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Project Title (used in work circles)',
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
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        description: 'Project thumbnail image (for work circles)',
      },
    },
    {
      name: 'workBubbleHoverText',
      type: 'textarea',
      label: 'Work Bubble Hover Text',
      admin: {
        description:
          'Short line shown when hovering a work circle on the Work page (desktop). e.g. "How boots became a brand platform."',
      },
    },
    {
      name: 'description',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => [
          ...rootFeatures,
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ],
      }),
      label: 'Description',
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Case Study',
          fields: [
            {
              name: 'clientName',
              type: 'text',
              label: 'Client Name',
              admin: {
                description: 'e.g. "The Venetian Resort Las Vegas"',
              },
            },
            {
              name: 'campaignTitle',
              type: 'text',
              label: 'Campaign Title',
              admin: {
                description: 'e.g. "Dinner!"',
              },
            },
            {
              name: 'subtitle',
              type: 'text',
              label: 'Subtitle',
              admin: {
                description: 'e.g. "Record growth from an under-appreciated experience."',
              },
            },
            {
              name: 'problemHeading',
              type: 'text',
              label: 'Problem Section Title',
              defaultValue: 'Problem',
              admin: {
                description: 'Heading shown above the problem copy. Defaults to "Problem".',
              },
            },
            {
              name: 'problem',
              type: 'textarea',
              label: 'Problem',
            },
            {
              name: 'sparkHeading',
              type: 'text',
              label: 'Spark Section Title',
              defaultValue: 'Spark',
              admin: {
                description: 'Heading shown above the spark copy. Defaults to "Spark".',
              },
            },
            {
              name: 'spark',
              type: 'textarea',
              label: 'Spark',
            },
            {
              name: 'growthFuelHeading',
              type: 'text',
              label: 'Growth Fuel Section Title',
              defaultValue: 'Growth Fuel',
              admin: {
                description: 'Heading shown above the growth fuel copy. Defaults to "Growth Fuel".',
              },
            },
            {
              name: 'growthFuel',
              type: 'textarea',
              label: 'Growth Fuel',
            },
            {
              name: 'results',
              type: 'textarea',
              label: 'Results',
              admin: {
                description: 'Text that appears inside the blue results circle',
              },
            },
            {
              name: 'contentBlocks',
              type: 'array',
              label: 'Content Blocks',
              admin: {
                description: 'Mix and match block layouts to tell the case study',
              },
              fields: [
                {
                  name: 'layout',
                  type: 'select',
                  label: 'Layout',
                  required: true,
                  defaultValue: 'alternating',
                  options: [
                    { label: 'Alternating row (media + caption)', value: 'alternating' },
                    { label: 'Full-width 16:9 (no caption)', value: 'fullWidth16x9' },
                    { label: 'Two portraits side-by-side (9:16, no captions)', value: 'twoPortrait' },
                  ],
                  admin: {
                    description: 'Choose how this block is rendered on the page',
                  },
                },
                {
                  name: 'media',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Image or Video File',
                  admin: {
                    description: 'Upload an image or video file. Leave empty if using a Video URL below.',
                    condition: (data, siblingData) => !siblingData?.videoUrl,
                  },
                },
                {
                  name: 'videoUrl',
                  type: 'text',
                  label: 'Video URL (Vimeo or YouTube)',
                  admin: {
                    description: 'Paste a Vimeo or YouTube link. This takes priority over an uploaded file.',
                    condition: (data, siblingData) => !siblingData?.media,
                  },
                },
                {
                  name: 'secondaryMedia',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Second Image or Video File',
                  admin: {
                    description: 'The right-hand media for the side-by-side portraits layout.',
                    condition: (data, siblingData) =>
                      siblingData?.layout === 'twoPortrait' && !siblingData?.secondaryVideoUrl,
                  },
                },
                {
                  name: 'secondaryVideoUrl',
                  type: 'text',
                  label: 'Second Video URL (Vimeo or YouTube)',
                  admin: {
                    description: 'Right-hand Vimeo/YouTube link for the side-by-side portraits layout.',
                    condition: (data, siblingData) =>
                      siblingData?.layout === 'twoPortrait' && !siblingData?.secondaryMedia,
                  },
                },
                {
                  name: 'aspectRatio',
                  type: 'select',
                  label: 'Aspect Ratio',
                  required: true,
                  defaultValue: '16:9',
                  options: [
                    { label: '16:9 (Landscape)', value: '16:9' },
                    { label: '9:16 (Portrait)', value: '9:16' },
                    { label: '1:1 (Square)', value: '1:1' },
                  ],
                  admin: {
                    description: 'Only used for the alternating row layout. Full-width and side-by-side layouts force their own ratios.',
                    condition: (data, siblingData) => siblingData?.layout === 'alternating' || !siblingData?.layout,
                  },
                },
                {
                  name: 'caption',
                  type: 'text',
                  label: 'Caption',
                  admin: {
                    description: 'Optional text caption (only shown for the alternating row layout).',
                    condition: (data, siblingData) => siblingData?.layout === 'alternating' || !siblingData?.layout,
                  },
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'Description',
                  admin: {
                    description: 'Optional paragraph description below the caption (only shown for the alternating row layout).',
                    condition: (data, siblingData) => siblingData?.layout === 'alternating' || !siblingData?.layout,
                  },
                },
              ],
            },
            {
              name: 'caseStudyContent',
              type: 'richText',
              label: 'Additional Content',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                ],
              }),
              admin: {
                description: 'Additional content blocks below the case study sections',
              },
            },
          ],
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
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateProject],
    afterDelete: [revalidateProjectDelete],
  },
}
