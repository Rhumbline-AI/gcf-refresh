import type { Block } from 'payload'

export const TeamBios: Block = {
  slug: 'teamBios',
  labels: {
    singular: 'Team Bios',
    plural: 'Team Bios',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Section Title',
      defaultValue: 'Our Team',
    },
    {
      name: 'members',
      type: 'relationship',
      relationTo: 'team-members',
      hasMany: true,
      label: 'Team Members',
      admin: {
        description:
          'Select team members in the order they should appear. Drag to reorder. Edit names, titles, photos, and bios under Team Members.',
      },
    },
    {
      name: 'firstPhotoSide',
      type: 'select',
      label: 'First Photo Side',
      defaultValue: 'left',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ],
      admin: {
        description: 'Which side the first person’s photo sits on. Rows alternate from there.',
      },
    },
  ],
}
