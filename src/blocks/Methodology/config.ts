import type { Block } from 'payload'

export const Methodology: Block = {
  slug: 'methodology',
  labels: {
    singular: 'Methodology',
    plural: 'Methodologies',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Title',
      defaultValue: 'How do we do it?',
    },
    {
      name: 'circleText',
      type: 'text',
      label: 'Revolving Circle Text',
      defaultValue: 'Inside Advantage',
      admin: {
        description:
          'Text that revolves around the outer edge of the circle. Keep it short (1–3 words). It will repeat automatically to fill the ring evenly.',
      },
    },
    {
      name: 'subtitle',
      type: 'text',
      label: 'Subtitle',
    },
    {
      name: 'definition',
      type: 'textarea',
      label: 'Definition Text',
      defaultValue:
        'We sit with your teams, learn your business, and solve problems alongside the people closest to them to identify:',
    },
    {
      name: 'items',
      type: 'array',
      label: 'Methodology Items',
      minRows: 3,
      maxRows: 3,
      fields: [
        {
          name: 'label',
          type: 'text',
          label: 'Label',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
          required: true,
        },
      ],
    },
  ],
}
