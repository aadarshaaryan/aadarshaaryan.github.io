import { useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
} from 'lucide-react'
import { CONTACT_CONFIG, SERVICES } from '../config/siteConfig'
import {
  buildWhatsAppUrl,
  formatInquiryMessage,
  getDirectWhatsAppUrl,
} from '../utils/whatsapp'

function SocialIcon({ id, className = '' }) {
  const props = {
    width: 15,
    height: 15,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  }

  switch (id) {
    case 'instagram':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      )
    case 'facebook':
      return (
        <svg {...props}>
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      )
    case 'linkedin':
      return (
        <svg {...props}>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      )
    case 'github':
      return (
        <svg {...props}>
          <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
        </svg>
      )
    case 'x':
      return (
        <svg {...props}>
          <path d="M4 4l16 16M20 4L4 20" />
        </svg>
      )
    case 'youtube':
      return (
        <svg {...props}>
          <rect x="2" y="5" width="20" height="14" rx="4" ry="4" />
          <polygon points="10 9 16 12 10 15 10 9" />
        </svg>
      )
    case 'fiverr':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M9.5 16.5v-5.5a2 2 0 0 1 2-2h1.5" />
          <path d="M8.5 12h4" />
          <path d="M15 12v4.5" />
          <circle cx="15" cy="9.2" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'telegram':
      return (
        <svg {...props}>
          <path d="M21.5 3.5L2.5 10.8l7.2 2.4 2.4 7.3 9.4-17z" />
          <path d="M9.7 13.2L17.5 7.5" />
        </svg>
      )
    default:
      return <ExternalLink size={15} className={className} />
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Contact({ selectedService, onServiceChange }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    contactNumber: '',
    description: '',
    budget: '',
    additionalInfo: '',
  })
  const [errors, setErrors] = useState({})
  const [reviewData, setReviewData] = useState(null)
  const [copied, setCopied] = useState(false)

  const handleChange = (field) => (event) => {
    const value = event.target.value
    if (field === 'service') {
      onServiceChange(value)
      setReviewData(null)
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }))
    }
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const validate = () => {
    const nextErrors = {}
    if (!formData.fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.'
    }
    if (formData.email.trim() && !EMAIL_PATTERN.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (!selectedService) {
      nextErrors.service = 'Please select a service category.'
    }
    if (!formData.description.trim()) {
      nextErrors.description = 'Please describe your project or requirements.'
    } else if (formData.description.trim().length < 10) {
      nextErrors.description = 'Please share a bit more detail (at least 10 characters).'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validate()) return
    const message = formatInquiryMessage({
      ...formData,
      service: selectedService,
    })
    const url = buildWhatsAppUrl(message)
    setReviewData({ message, url })
    setCopied(false)
  }

  const handleCopyMessage = async () => {
    if (!reviewData?.message) return
    try {
      await navigator.clipboard.writeText(reviewData.message)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      id="contact"
      className="scroll-mt-16 border-t border-white/10 px-5 py-20 md:px-16 md:py-28"
    >
      <div className="reveal mx-auto max-w-7xl">
        <p className="mb-6 text-[11px] tracking-[0.4em] text-neutral-400 md:mb-8 md:text-xs md:tracking-[0.5em]">
          05 / GET IN TOUCH
        </p>

        <h2 className="text-4xl font-semibold leading-[1.06] sm:text-5xl md:text-7xl lg:text-8xl md:leading-tight">
          HAVE SOMETHING
          <br />
          <span className="text-neutral-500">IN MIND?</span>
        </h2>

        <p className="mt-5 max-w-xl text-sm leading-6 text-neutral-400 md:text-base md:leading-7">
          Tell me what you're building. Let's discuss the possibilities.
        </p>

        {/* Two-column layout: Direct channels & Resume | Project Inquiry Form */}
        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          {/* Left: Direct contact channels, socials, resume */}
          <div className="flex flex-col gap-8">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <a
                href={getDirectWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[60px] items-center justify-between border border-[#42ff83]/45 bg-[#42ff83]/[0.06] px-5 py-4 transition hover:border-[#42ff83] hover:bg-[#42ff83]/12"
              >
                <div className="flex items-center gap-3.5">
                  <MessageCircle size={18} className="text-[#42ff83]" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-medium tracking-[0.18em] text-white uppercase">
                        WhatsApp
                      </p>
                      <span className="border border-[#42ff83]/40 bg-[#42ff83]/10 px-1.5 py-0.5 text-[9px] tracking-[0.18em] text-[#8dffb6] uppercase">
                        Preferred
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      {CONTACT_CONFIG.phoneDisplay}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-[#42ff83] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>

              <a
                href={CONTACT_CONFIG.phoneHref}
                className="group flex min-h-[60px] items-center justify-between border border-white/15 bg-[#080808]/90 px-5 py-4 transition hover:border-white/50"
              >
                <div className="flex items-center gap-3.5">
                  <Phone size={18} className="text-neutral-300" />
                  <div>
                    <p className="text-xs font-medium tracking-[0.18em] text-white uppercase">
                      Call Direct
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      {CONTACT_CONFIG.phoneDisplay}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-neutral-500 transition group-hover:text-white"
                />
              </a>

              <a
                href={`mailto:${CONTACT_CONFIG.email}`}
                className="group flex min-h-[60px] items-center justify-between border border-white/15 bg-[#080808]/90 px-5 py-4 transition hover:border-white/50 sm:col-span-2 lg:col-span-1"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <Mail size={18} className="shrink-0 text-neutral-300" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium tracking-[0.18em] text-white uppercase">
                      Email
                    </p>
                    <p className="mt-0.5 truncate text-xs text-neutral-400">
                      {CONTACT_CONFIG.email}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  className="shrink-0 text-neutral-500 transition group-hover:text-white"
                />
              </a>
            </div>

            {/* Social profiles */}
            <div>
              <p className="mb-3 text-[10px] tracking-[0.3em] text-neutral-400 uppercase">
                Connect Across Platforms
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
                {CONTACT_CONFIG.socials.map((social) => (
                    <a
                      key={social.id}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-[48px] items-center gap-2.5 border border-white/10 bg-[#080808]/80 px-4 py-3 text-xs tracking-wider text-neutral-300 transition hover:border-[#42ff83]/50 hover:text-white"
                    >
                      <SocialIcon
                        id={social.id}
                        className="shrink-0 text-neutral-400 transition group-hover:text-[#42ff83]"
                      />
                      <span className="truncate">{social.name}</span>
                    </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Project Inquiry Form (Form -> Review -> WhatsApp) */}
          <div
            id="contact-inquiry"
            className="border border-white/15 bg-[#090909]/95 p-6 md:p-8"
          >
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] tracking-[0.3em] text-[#42ff83] uppercase">
                  Project Inquiry
                </p>
                <h3 className="mt-1.5 text-xl font-semibold text-white">
                  Send Details via WhatsApp
                </h3>
              </div>
            </div>

            {reviewData ? (
              <div className="space-y-5">
                <div className="border border-[#42ff83]/35 bg-[#42ff83]/[0.05] p-4">
                  <p className="text-xs font-medium tracking-[0.16em] text-[#8dffb6] uppercase">
                    Ready to Send — Review Your Message
                  </p>
                  <p className="mt-1.5 text-[11px] leading-5 text-neutral-400">
                    No data is sent to a server. Click below to open WhatsApp with this
                    prefilled message and send it manually.
                  </p>
                </div>

                <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words border border-white/10 bg-black/80 p-4 font-mono text-xs leading-6 text-neutral-200">
                  {reviewData.message}
                </pre>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <a
                    href={reviewData.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-2 border border-[#42ff83] bg-[#42ff83] px-5 py-3 text-xs font-semibold tracking-[0.18em] text-black uppercase transition hover:bg-transparent hover:text-[#42ff83]"
                  >
                    <MessageCircle size={16} />
                    <span>Continue to WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="flex min-h-[48px] items-center justify-center gap-2 border border-white/25 px-5 py-3 text-xs tracking-[0.16em] text-white uppercase transition hover:border-white"
                  >
                    {copied ? <Check size={15} className="text-[#42ff83]" /> : <Copy size={15} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setReviewData(null)}
                  className="inline-flex min-h-[40px] items-center gap-2 text-xs tracking-wider text-neutral-400 transition hover:text-white"
                >
                  <Edit3 size={14} />
                  <span>Edit inquiry details</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inquiry-name"
                      className="mb-1.5 block text-[11px] tracking-[0.18em] text-neutral-400 uppercase"
                    >
                      Full Name *
                    </label>
                    <input
                      id="inquiry-name"
                      type="text"
                      value={formData.fullName}
                      onChange={handleChange('fullName')}
                      placeholder="Your name"
                      aria-invalid={Boolean(errors.fullName)}
                      className="min-h-[46px] w-full border border-white/15 bg-black/75 px-3.5 py-2.5 text-sm text-white placeholder-neutral-400 outline-none transition focus:border-[#42ff83]/70"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-[11px] text-red-400">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-service"
                      className="mb-1.5 block text-[11px] tracking-[0.18em] text-neutral-400 uppercase"
                    >
                      Service Interested In *
                    </label>
                    <select
                      id="inquiry-service"
                      value={selectedService}
                      onChange={handleChange('service')}
                      className="min-h-[46px] w-full border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-[#42ff83]/70"
                    >
                      {SERVICES.map((service) => (
                        <option key={service.id} value={service.name}>
                          {service.name}
                        </option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                    {errors.service && (
                      <p className="mt-1 text-[11px] text-red-400">{errors.service}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inquiry-email"
                      className="mb-1.5 block text-[11px] tracking-[0.18em] text-neutral-400 uppercase"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="inquiry-email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange('email')}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className="min-h-[46px] w-full border border-white/15 bg-black/75 px-3.5 py-2.5 text-sm text-white placeholder-neutral-400 outline-none transition focus:border-[#42ff83]/70"
                    />
                    {errors.email && (
                      <p className="mt-1 text-[11px] text-red-400">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-phone"
                      className="mb-1.5 block text-[11px] tracking-[0.18em] text-neutral-400 uppercase"
                    >
                      WhatsApp / Phone (Optional)
                    </label>
                    <input
                      id="inquiry-phone"
                      type="tel"
                      value={formData.contactNumber}
                      onChange={handleChange('contactNumber')}
                      placeholder="+91 ..."
                      className="min-h-[46px] w-full border border-white/15 bg-black/75 px-3.5 py-2.5 text-sm text-white placeholder-neutral-400 outline-none transition focus:border-[#42ff83]/70"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-budget"
                    className="mb-1.5 block text-[11px] tracking-[0.18em] text-neutral-400 uppercase"
                  >
                    Approximate Budget (Optional)
                  </label>
                  <input
                    id="inquiry-budget"
                    type="text"
                    value={formData.budget}
                    onChange={handleChange('budget')}
                    placeholder="e.g. Flexible / to be discussed"
                    className="min-h-[46px] w-full border border-white/15 bg-black/75 px-3.5 py-2.5 text-sm text-white placeholder-neutral-400 outline-none transition focus:border-[#42ff83]/70"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-description"
                    className="mb-1.5 block text-[11px] tracking-[0.18em] text-neutral-400 uppercase"
                  >
                    Project Description / Requirements *
                  </label>
                  <textarea
                    id="inquiry-description"
                    rows={4}
                    value={formData.description}
                    onChange={handleChange('description')}
                    placeholder="Tell me about what you want to build, timeline, or key features..."
                    aria-invalid={Boolean(errors.description)}
                    className="w-full resize-y border border-white/15 bg-black/75 px-3.5 py-2.5 text-sm text-white placeholder-neutral-400 outline-none transition focus:border-[#42ff83]/70"
                  />
                  {errors.description && (
                    <p className="mt-1 text-[11px] text-red-400">{errors.description}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-extra"
                    className="mb-1.5 block text-[11px] tracking-[0.18em] text-neutral-400 uppercase"
                  >
                    Additional Information (Optional)
                  </label>
                  <input
                    id="inquiry-extra"
                    type="text"
                    value={formData.additionalInfo}
                    onChange={handleChange('additionalInfo')}
                    placeholder="Reference links, preferred deadline, etc."
                    className="min-h-[46px] w-full border border-white/15 bg-black/75 px-3.5 py-2.5 text-sm text-white placeholder-neutral-400 outline-none transition focus:border-[#42ff83]/70"
                  />
                </div>

                <button
                  type="submit"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 border border-white bg-white px-6 py-3 text-xs font-semibold tracking-[0.2em] text-black uppercase transition hover:bg-transparent hover:text-white active:bg-transparent active:text-white"
                >
                  <span>Review Inquiry Message</span>
                  <ArrowUpRight size={15} />
                </button>

                <p className="text-[11px] leading-5 text-neutral-400">
                  This form generates a prefilled WhatsApp message locally in your browser.
                  Nothing is stored or sent automatically.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 border-t border-white/10 pt-8 md:mt-28">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-base font-semibold tracking-widest md:text-lg">
                AADARSH AARYAN.
              </p>
              <p className="mt-1.5 text-xs text-neutral-400">
                Developer · Entrepreneur · Independent Tech Builder · Bihar, India
              </p>
            </div>

            <p className="text-[11px] tracking-[0.14em] text-neutral-300 uppercase">
              © {new Date().getFullYear()} Aadarsh Aaryan. All rights reserved.
            </p>
          </div>

          <div className="mt-8 grid gap-6 border-t border-white/10 pt-6 md:grid-cols-2 md:gap-10">
            <div>
              <p className="mb-2 text-[10px] font-medium tracking-[0.26em] text-neutral-300 uppercase">
                Information Disclaimer
              </p>
              <p className="text-[11px] leading-5 text-neutral-400">
                The information displayed on this website, including service offerings,
                pricing, features, and availability, is subject to change without prior
                notice. Some information may become outdated. Please contact us directly
                to confirm current services, pricing, and availability.{' '}
                <a
                  href={getDirectWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#8dffb6] underline decoration-[#42ff83]/60 underline-offset-4 transition hover:text-white"
                >
                  WhatsApp
                </a>{' '}
                is the preferred contact channel.
              </p>
            </div>

            <div>
              <p className="mb-2 text-[10px] font-medium tracking-[0.26em] text-neutral-300 uppercase">
                Copyright &amp; Usage Notice
              </p>
              <p className="text-[11px] leading-5 text-neutral-400">
                © {new Date().getFullYear()} Aadarsh Aaryan. All rights reserved. All
                original content, designs, graphics, logos, branding elements, text, and
                other materials on this website are protected by applicable intellectual
                property laws. You may not reproduce, redistribute, commercially use,
                modify, or claim ownership of these materials without prior written
                permission from the respective rights holder.
              </p>
              <p className="mt-2 text-[11px] leading-5 text-neutral-400">
                Third-party names, trademarks, logos, and linked resources remain the
                property of their respective owners.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </section>
  )
}

export default Contact
