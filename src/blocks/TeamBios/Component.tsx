import React from 'react'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { ScrollReveal } from '@/components/ScrollReveal'
import circleBg from '@/images/blue-noise-background.jpg'
import type { TeamMember } from '@/payload-types'
import { getCachedTeamMembersByIds } from '@/utilities/getCachedTeamMembersByIds'

import { TeamPhotoMotion } from './PhotoMotion'
import { PhotoSwap } from './PhotoSwap'
import { TEAM_PHOTO_VARIANTS, type TeamPhotoVariant } from './variants'

type TextReveal = Pick<
  React.ComponentProps<typeof ScrollReveal>,
  'animation' | 'duration' | 'delay' | 'staggerChildren' | 'stagger'
>

// Bio copy pairs with each photo entrance so consecutive rows don't move identically.
const textRevealFor = (variant: TeamPhotoVariant, photoOnRight: boolean): TextReveal => {
  switch (variant) {
    case 'rise':
      return { animation: 'fadeIn', duration: 1.4, delay: 0.3 }
    case 'focus':
      // Slide in from the outer edge, away from the photo.
      return { animation: photoOnRight ? 'fadeLeft' : 'fadeRight', duration: 1.1, delay: 0.15 }
    case 'drift':
      return { animation: 'fadeUp', duration: 0.9, delay: 0.2, staggerChildren: true, stagger: 0.15 }
    case 'slide':
    default:
      return { animation: 'fadeUp', duration: 1 }
  }
}

// How far (as a fraction of the circle's width) the photo layer extends above the circle.
const PHOTO_BREAKOUT = 0.2
const CIRCLE_CENTER_Y = ((PHOTO_BREAKOUT + 0.5) / (1 + PHOTO_BREAKOUT)) * 100

type TeamBiosBlockProps = {
  title?: string | null
  members?: (number | TeamMember)[] | null
  firstPhotoSide?: ('left' | 'right') | null
}

export const TeamBiosBlock = async ({ title, members, firstPhotoSide }: TeamBiosBlockProps) => {
  if (!members || members.length === 0) return null

  const memberIds = members.map((m) => (typeof m === 'object' ? m.id : m))

  const docs = await getCachedTeamMembersByIds(memberIds)

  const sortedMembers = memberIds
    .map((id) => docs.find((m) => m.id === id))
    .filter((m): m is TeamMember => m !== undefined)

  if (sortedMembers.length === 0) return null

  const firstOnRight = firstPhotoSide === 'right'

  // overflow-x-clip lets the decorative rings bleed off the viewport edges
  // without introducing horizontal scroll.
  return (
    <section className="relative dot-matrix-bg overflow-x-clip pt-10 pb-16 md:pt-16 md:pb-24">
      <div className="container">
        {title && (
          <h1
            className="text-center text-3xl sm:text-4xl md:text-5xl text-[#1a1a1a] leading-[1.2] font-light mb-12 md:mb-20"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            {title}
          </h1>
        )}

        <div className="flex flex-col gap-16 md:gap-24 lg:gap-28">
          {sortedMembers.map((member, i) => (
            <TeamBioRow
              key={member.id}
              member={member}
              photoOnRight={i % 2 === 0 ? firstOnRight : !firstOnRight}
              variant={TEAM_PHOTO_VARIANTS[i % TEAM_PHOTO_VARIANTS.length]}
              priority={i === 0}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function TeamBioRow({
  member,
  photoOnRight,
  variant,
  priority,
}: {
  member: TeamMember
  photoOnRight: boolean
  variant: TeamPhotoVariant
  priority: boolean
}) {
  return (
    <div
      className={`grid grid-cols-1 items-center gap-8 md:gap-12 lg:gap-16 max-w-[1100px] mx-auto ${
        photoOnRight ? 'md:grid-cols-[3fr_2fr]' : 'md:grid-cols-[2fr_3fr]'
      }`}
    >
      <div className={`flex justify-center pt-12 md:pt-0 ${photoOnRight ? 'md:order-2' : ''}`}>
        <TeamPhoto
          member={member}
          ringSide={photoOnRight ? 'right' : 'left'}
          variant={variant}
          priority={priority}
        />
      </div>

      <ScrollReveal
        {...textRevealFor(variant, photoOnRight)}
        className="relative z-10 max-w-[520px] mx-auto md:mx-0 w-full"
        style={{ fontFamily: 'var(--font-inter)' }}
      >
        <h2 className="text-center md:text-left text-2xl md:text-3xl text-[#1a1a1a] font-medium leading-tight">
          {member.name}
        </h2>
        {member.jobTitle && (
          <p className="text-center md:text-left text-sm md:text-base text-[#1a1a1a]/70 font-light mt-1">
            {member.jobTitle}
          </p>
        )}
        {member.bio && (
          <RichText
            data={member.bio}
            enableGutter={false}
            enableProse={false}
            className="mt-5 md:mt-6 text-sm md:text-base text-[#1a1a1a] font-light leading-relaxed [&_p]:mb-4 [&_p:last-child]:mb-0 [&_a]:underline"
          />
        )}
      </ScrollReveal>
    </div>
  )
}

function TeamPhoto({
  member,
  ringSide,
  variant,
  priority,
}: {
  member: TeamMember
  ringSide: 'left' | 'right'
  variant: TeamPhotoVariant
  priority: boolean
}) {
  const photo = member.photo && typeof member.photo === 'object' ? member.photo : null
  const childhood =
    member.childhoodPhoto && typeof member.childhoodPhoto === 'object' ? member.childhoodPhoto : null
  const headshot = photo && (
    <Media
      resource={photo}
      alt={photo.alt || member.name}
      fill
      priority={priority}
      size="(max-width: 768px) 90vw, 480px"
      imgClassName="object-cover object-bottom"
    />
  )
  const initials = member.name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <TeamPhotoMotion
      side={ringSide}
      variant={variant}
      className="relative w-[min(72vw,320px)] md:w-[clamp(240px,26vw,380px)] aspect-square"
    >
      {/* Outline ring nudged up and toward the page edge so it bleeds off-screen (desktop only).
          The outer div owns the centering transform; GSAP animates the inner one. */}
      <div
        className="absolute hidden md:block pointer-events-none"
        aria-hidden
        style={{
          width: '160%',
          aspectRatio: '1 / 1',
          top: '35%',
          left: ringSide === 'left' ? '15%' : '85%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <div data-motion="ring" className="w-full h-full rounded-full border-[1.5px] border-[#307fe2]" />
      </div>

      <div data-motion="photo" className="absolute inset-0 z-10">
        <div
          className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center"
          style={{
            backgroundColor: '#307fe2',
            backgroundImage: `linear-gradient(rgba(48,127,226,0.8), rgba(48,127,226,0.8)), url(${circleBg.src})`,
            backgroundSize: 'auto, 200%',
            backgroundPosition: '0% 0%',
            animation: 'blueNoiseShift 2s steps(10) infinite',
          }}
        >
          {!photo && (
            <span
              className="text-white font-extralight text-5xl md:text-6xl tracking-wide"
              style={{ fontFamily: 'var(--font-inter)' }}
              aria-hidden
            >
              {initials}
            </span>
          )}
        </div>

        {/* Mask = circle ∪ everything above its center, so heads rise past the rim while
            shoulders stay clipped. The circle sits half a width from the layer's bottom
            and sides, so `closest-side` resolves to exactly its radius. */}
        {photo && (
          <div
            className="absolute inset-x-0 bottom-0 z-20"
            style={{
              top: `-${PHOTO_BREAKOUT * 100}%`,
              maskImage: `radial-gradient(circle closest-side at 50% ${CIRCLE_CENTER_Y}%, #000 99.5%, transparent 100%), linear-gradient(#000, #000)`,
              maskSize: `100% 100%, 100% ${CIRCLE_CENTER_Y}%`,
              maskPosition: 'center, top',
              maskRepeat: 'no-repeat',
              WebkitMaskImage: `radial-gradient(circle closest-side at 50% ${CIRCLE_CENTER_Y}%, #000 99.5%, transparent 100%), linear-gradient(#000, #000)`,
              WebkitMaskSize: `100% 100%, 100% ${CIRCLE_CENTER_Y}%`,
              WebkitMaskPosition: 'center, top',
              WebkitMaskRepeat: 'no-repeat',
            }}
          >
            {childhood ? (
              <PhotoSwap
                label={`Show ${member.name} as a kid`}
                photo={headshot}
                childhood={
                  // Full photo (background included), so it fills the circle only — no breakout.
                  <div className="absolute inset-x-0 bottom-0 aspect-square rounded-full overflow-hidden">
                    <Media
                      resource={childhood}
                      alt={childhood.alt || `${member.name} as a kid`}
                      fill
                      size="(max-width: 768px) 90vw, 480px"
                      imgClassName="object-cover object-center"
                    />
                  </div>
                }
              />
            ) : (
              <div className="absolute inset-0">{headshot}</div>
            )}
          </div>
        )}
      </div>
    </TeamPhotoMotion>
  )
}
