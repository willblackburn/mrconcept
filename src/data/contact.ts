export const contactEmail = 'mrconcept@outlook.com'

export function beatEnquiryHref(title: string) {
  return `mailto:${contactEmail}?subject=${encodeURIComponent(`Beat enquiry: ${title}`)}`
}
