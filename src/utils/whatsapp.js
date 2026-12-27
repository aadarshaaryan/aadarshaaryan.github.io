import { CONTACT_CONFIG } from '../config/siteConfig'

/**
 * Builds a properly encoded WhatsApp URL using the central WhatsApp number.
 * Never opens automatically — returns a URL for an explicit user click.
 */
export function buildWhatsAppUrl(message) {
  const safeMessage = typeof message === 'string' ? message.trim() : ''
  return `https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(safeMessage)}`
}

export function getDirectWhatsAppUrl() {
  return buildWhatsAppUrl(
    'Hello Aadarsh! I visited your portfolio and would like to discuss a project with you.'
  )
}

export function getServiceWhatsAppUrl(serviceName) {
  const label = serviceName || 'your services'
  return buildWhatsAppUrl(
    `Hello Aadarsh! I'm interested in discussing ${label}. I'd like to share my requirements and understand the estimated pricing.`
  )
}

/**
 * Formats validated inquiry form fields into a clean WhatsApp message.
 */
export function formatInquiryMessage(formData) {
  const lines = [
    'Hello Aadarsh! I would like to discuss a project inquiry:',
    '',
    `Name: ${formData.fullName.trim()}`,
    `Service Interested In: ${formData.service}`,
  ]

  if (formData.email?.trim()) {
    lines.push(`Email: ${formData.email.trim()}`)
  }
  if (formData.contactNumber?.trim()) {
    lines.push(`WhatsApp / Phone: ${formData.contactNumber.trim()}`)
  }
  if (formData.budget?.trim()) {
    lines.push(`Approximate Budget: ${formData.budget.trim()}`)
  }

  lines.push('')
  lines.push('Project Description:')
  lines.push(formData.description.trim())

  if (formData.additionalInfo?.trim()) {
    lines.push('')
    lines.push('Additional Information:')
    lines.push(formData.additionalInfo.trim())
  }

  return lines.join('\n')
}
