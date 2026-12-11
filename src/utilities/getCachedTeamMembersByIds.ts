import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

import type { TeamMember } from '@/payload-types'
import { cacheTags } from './cacheTags'

/**
 * Cached fetch of team members by id for the Team Bios block. Tagged with the
 * team-members collection tag so any edit (via `revalidateTeamMember`) busts it.
 * depth: 1 populates each member's photo.
 */
export const getCachedTeamMembersByIds = (ids: (number | string)[]): Promise<TeamMember[]> =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config: configPromise })
      const result = await payload.find({
        collection: 'team-members',
        depth: 1,
        pagination: false,
        where: {
          id: {
            in: ids,
          },
        },
      })
      return result.docs as TeamMember[]
    },
    ['team-members-by-ids', ids.join(',')],
    { tags: [cacheTags.collection('team-members')], revalidate: 3600 },
  )()
