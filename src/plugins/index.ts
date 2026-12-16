import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'
import {
  CONTACT_FORM_NOTIFY_EMAIL,
  formatSubmissionText,
  getSubmitterEmail,
  getSubmitterName,
} from '@/utilities/contactFormEmail'

import { Page, Post, Project } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { SITE_DEFAULT_TITLE, getPagePath, withBrand } from '@/utilities/siteMetadata'

const generateTitle: GenerateTitle<Post | Page | Project> = ({ doc }) => {
  return withBrand(doc?.title) || SITE_DEFAULT_TITLE
}

const generateURL: GenerateURL<Post | Page | Project> = ({ collectionSlug, doc }) => {
  const url = getServerSideURL()

  if (!doc?.slug) return url
  if (collectionSlug === 'posts') return `${url}/posts/${doc.slug}`
  if (collectionSlug === 'projects') return `${url}/work/${doc.slug}`
  return `${url}${getPagePath(doc.slug)}`
}

export const plugins: Plugin[] = [
  // Activate Vercel Blob storage anywhere a token is present (production + local
  // dev). The previous gate also required `process.env.VERCEL`, which meant new
  // local uploads went to public/media/ on disk while the Neon DB row pointed
  // at a /api/media/file/... URL — fine locally, broken on prod. Now both
  // environments behave the same: every Media upload (and its sized variants)
  // is written straight to Blob and the DB stores the canonical Blob URL.
  ...(process.env.BLOB_READ_WRITE_TOKEN
    ? [
        vercelBlobStorage({
          collections: {
            media: true,
          },
          token: process.env.BLOB_READ_WRITE_TOKEN,
          // clientUploads = true makes the admin UI request a signed token and
          // PUT the file straight from the browser to Vercel Blob, bypassing
          // the serverless function entirely. Without it, every upload streams
          // through a serverless function and Vercel hard-caps the request
          // body at ~4.5 MB — which is what produced the
          // "Your request was too large to submit successfully" error on
          // larger video uploads. With clientUploads on, the practical ceiling
          // is the Blob limit (~5 GB).
          clientUploads: true,
        }),
      ]
    : []),
  redirectsPlugin({
    collections: ['pages', 'posts'],
    overrides: {
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description: 'You will need to rebuild the website when changing this field.',
              },
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formOverrides: {
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
    formSubmissionOverrides: {
      hooks: {
        afterChange: [
          async ({ doc, operation, req }) => {
            if (operation !== 'create') return

            const formId = typeof doc.form === 'object' ? doc.form?.id : doc.form
            if (!formId) return

            const form = await req.payload.findByID({
              collection: 'forms',
              id: formId,
              depth: 0,
            })

            const hasConfiguredRecipient = form.emails?.some((email) => email.emailTo?.trim())
            if (hasConfiguredRecipient) return

            const submitterEmail = getSubmitterEmail(doc.submissionData)
            const submitterName = getSubmitterName(doc.submissionData)

            try {
              await req.payload.sendEmail({
                to: CONTACT_FORM_NOTIFY_EMAIL,
                replyTo: submitterEmail,
                subject: `New contact form submission${submitterName ? ` from ${submitterName}` : ''}`,
                text: `New contact form submission:\n\n${formatSubmissionText(doc.submissionData)}`,
              })
            } catch (error) {
              req.payload.logger.error(
                { err: error },
                'Failed to send contact form notification email',
              )
            }
          },
        ],
      },
    },
  }),
  searchPlugin({
    collections: ['posts'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
    },
  }),
]
