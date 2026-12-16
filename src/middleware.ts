import { NextResponse, type NextRequest } from 'next/server'

import { slugify } from './utilities/slugify'

// Posts and case studies used to get slugs with punctuation ("who-are-you,-and-why-do-i-care?",
// "academy-sports-&-outdoors"). Slugs are now always slugified, so any non-canonical slug
// (including encoded variants already indexed or shared) maps to exactly one clean URL.
// /projects/* was a duplicate of /work/* and folds into the same single hop.
export function middleware(request: NextRequest) {
  const [, section, rawSlug] = request.nextUrl.pathname.split('/')
  if (!rawSlug) return NextResponse.next()

  let decoded: string
  try {
    decoded = decodeURIComponent(rawSlug)
  } catch {
    decoded = rawSlug
  }

  const clean = slugify(decoded)
  const targetSection = section === 'projects' ? 'work' : section
  if (!clean || (clean === rawSlug && targetSection === section)) return NextResponse.next()

  const url = request.nextUrl.clone()
  url.pathname = `/${targetSection}/${clean}`
  url.search = ''
  return NextResponse.redirect(url, 301)
}

export const config = {
  matcher: ['/posts/:slug', '/work/:slug', '/projects/:slug'],
}
