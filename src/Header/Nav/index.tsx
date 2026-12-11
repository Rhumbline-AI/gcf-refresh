'use client'

import React, { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

import type { Header as HeaderType } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'
import { ChevronDown, Menu, X } from 'lucide-react'
import blueNoiseBg from '@/images/blue-noise-background.jpg'

const blueNoiseStyle = (size: string): React.CSSProperties => ({
  backgroundColor: '#307fe2',
  backgroundImage: `linear-gradient(rgba(48,127,226,0.8), rgba(48,127,226,0.8)), url(${blueNoiseBg.src})`,
  backgroundSize: `auto, ${size}`,
  backgroundPosition: '0% 0%',
  animation: 'blueNoiseShift 2s steps(10) infinite',
})

const desktopLinkClass =
  'text-foreground font-medium text-base lg:text-lg tracking-wide hover:text-primary transition-colors whitespace-nowrap'

export const HeaderNav: React.FC<{ data: HeaderType }> = ({ data }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<number | null>(null)
  const desktopNavRef = useRef<HTMLElement>(null)
  const pathname = usePathname()
  const navItems = data?.navItems || []

  useEffect(() => {
    setMobileMenuOpen(false)
    setOpenDropdown(null)
  }, [pathname])

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileMenuOpen])

  // A dropdown opened by tapping its chevron (touch devices have no hover)
  // closes on any outside click or Escape.
  useEffect(() => {
    if (openDropdown === null) return

    const handlePointerDown = (e: PointerEvent) => {
      if (!desktopNavRef.current?.contains(e.target as Node)) setOpenDropdown(null)
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openDropdown])

  return (
    <>
      {/* Desktop Navigation */}
      <nav ref={desktopNavRef} className="hidden md:flex gap-4 lg:gap-8 items-center">
        {navItems.map(({ link, subItems }, i) => {
          if (!subItems || subItems.length === 0) {
            return (
              <CMSLink
                key={i}
                {...link}
                appearance="link"
                className={desktopLinkClass}
                style={{ fontFamily: 'var(--font-inter)' }}
              />
            )
          }

          const isOpen = openDropdown === i

          return (
            <div key={i} className="relative group">
              <div className="flex items-center gap-1">
                <CMSLink
                  {...link}
                  appearance="link"
                  className={desktopLinkClass}
                  style={{ fontFamily: 'var(--font-inter)' }}
                />
                <button
                  type="button"
                  className="flex items-center justify-center w-6 h-6 -mr-1 text-foreground hover:text-primary transition-colors"
                  aria-label={`${isOpen ? 'Hide' : 'Show'} ${link.label ?? ''} links`}
                  aria-expanded={isOpen}
                  onClick={(e) => {
                    if (isOpen) e.currentTarget.blur()
                    setOpenDropdown(isOpen ? null : i)
                  }}
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden
                  />
                </button>
              </div>

              {/* pt-4 bridges the gap below the label so the hover doesn't drop
                  while the pointer travels down into the panel. */}
              <div
                className={`absolute left-0 top-full pt-4 z-50 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 ${
                  isOpen ? 'visible opacity-100 translate-y-0' : 'invisible opacity-0 translate-y-1'
                }`}
              >
                <div
                  className="min-w-[200px] px-6 py-2 flex flex-col divide-y divide-white/40 shadow-lg"
                  style={blueNoiseStyle('300%')}
                >
                  {subItems.map(({ link: subLink }, j) => (
                    <CMSLink
                      key={j}
                      {...subLink}
                      appearance="link"
                      className="justify-start h-auto px-0 py-3 rounded-none text-left text-white font-medium text-base lg:text-lg tracking-wide uppercase no-underline hover:no-underline hover:text-[#343434] focus:no-underline transition-colors whitespace-nowrap"
                      style={{ fontFamily: 'var(--font-inter)' }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </nav>

      {/* Mobile Menu Button */}
      <button 
        className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-[#343434] text-white"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile Navigation - Full Screen Overlay */}
      {mobileMenuOpen && (
        <nav
          className="fixed inset-0 z-50 flex flex-col items-center justify-center md:hidden"
          style={blueNoiseStyle('500%')}
        >
          {/* GCF Logo top-left */}
          <div className="absolute top-4 left-4">
            <Logo />
          </div>

          {/* Close button */}
          <button
            className="absolute top-6 right-4 flex items-center justify-center w-10 h-10 rounded-full bg-[#343434] text-white"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Nav Links */}
          <div className="flex flex-col items-center gap-10">
            {navItems.map(({ link, subItems }, i) => {
              return (
                <div key={i} className="flex flex-col items-center gap-4">
                  <CMSLink
                    {...link}
                    appearance="link"
                    className="text-[#343434] font-bold text-4xl uppercase tracking-wider no-underline hover:no-underline hover:text-white focus:no-underline transition-colors"
                    style={{ fontFamily: 'var(--font-inter)' }}
                    onClick={() => setMobileMenuOpen(false)}
                  />
                  {subItems && subItems.length > 0 && (
                    <div className="flex flex-col items-center gap-3">
                      {subItems.map(({ link: subLink }, j) => (
                        <CMSLink
                          key={j}
                          {...subLink}
                          appearance="link"
                          className="text-white font-semibold text-xl uppercase tracking-wider no-underline hover:no-underline hover:text-[#343434] focus:no-underline transition-colors"
                          style={{ fontFamily: 'var(--font-inter)' }}
                          onClick={() => setMobileMenuOpen(false)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </nav>
      )}
    </>
  )
}
