import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import type { TeamMember } from '../../payload-types'
import { cacheTags } from '../../utilities/cacheTags'

// Team members only render through the Team Bios block, whose member lookup is
// tagged with the collection tag — busting it also refreshes any page using it.
const revalidateTeamMembers = async () => {
  const { revalidateTag } = await import('next/cache')
  revalidateTag(cacheTags.collection('team-members'))
}

export const revalidateTeamMember: CollectionAfterChangeHook<TeamMember> = async ({
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating team member: ${doc?.name}`)
    await revalidateTeamMembers()
  }
  return doc
}

export const revalidateTeamMemberDelete: CollectionAfterDeleteHook<TeamMember> = async ({
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating after team member delete: ${doc?.name}`)
    await revalidateTeamMembers()
  }
  return doc
}
