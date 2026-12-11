import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateTeamMember, revalidateTeamMemberDelete } from './hooks/revalidateTeamMember'

export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  labels: {
    singular: 'Team Member',
    plural: 'Team Members',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'jobTitle', 'updatedAt'],
    useAsTitle: 'name',
    description:
      'People shown on the Team page. Add them to the page (and set their order) in the Team Bios block.',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'jobTitle',
      type: 'text',
      label: 'Title',
      admin: {
        description: 'e.g. "Founder & Chief Strategy Officer"',
      },
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Square headshot, at least 1200×1200. Transparent PNG cutouts let the blue circle show behind the person.',
      },
    },
    {
      name: 'bio',
      type: 'richText',
      label: 'Bio',
    },
  ],
  hooks: {
    afterChange: [revalidateTeamMember],
    afterDelete: [revalidateTeamMemberDelete],
  },
}
