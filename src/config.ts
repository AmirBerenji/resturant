/** Site-wide settings. Every value marked PLACEHOLDER must be replaced before going live. */
export const RESTAURANT = {
  name: 'Forno & Brace',
  tagline: 'Wood-fired Italian. Hand-smashed burgers.',
  /** Digits only, with country code. Set to '' to switch checkout to demo mode. */
  whatsappNumber: '37495802393',
  currency: 'USD',
  // PLACEHOLDER contact details — invented for layout only
  address: '12 Example Street, Your City (placeholder)',
  phone: '+1 555 0100 (placeholder)',
  email: 'hello@example.com (placeholder)',
  hours: [
    { days: 'Monday to Thursday', time: '12:00 – 22:00' },
    { days: 'Friday and Saturday', time: '12:00 – 23:30' },
    { days: 'Sunday', time: '13:00 – 21:00' },
  ],
} as const

export const DEMO_MODE = RESTAURANT.whatsappNumber.trim() === ''
