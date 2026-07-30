import type { CollectionAfterChangeHook } from 'payload'
import type { Redirect } from '@/payload-types'

export const revalidateRedirects: CollectionAfterChangeHook<Redirect> = async ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating redirects`)
    const { revalidatePath, revalidateTag } = await import('next/cache')
    revalidateTag('redirects')

    // The old "from" path may already be cached (e.g. as a 404) from before
    // this redirect existed, so bust that specific path directly rather than
    // relying solely on the generic tag to reach an already-cached page.
    if (doc.from) revalidatePath(doc.from)
    if (previousDoc?.from && previousDoc.from !== doc.from) revalidatePath(previousDoc.from)
  }

  return doc
}
