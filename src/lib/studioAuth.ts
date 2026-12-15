import { createHmac, timingSafeEqual } from 'node:crypto'

export const STUDIO_COOKIE = 'mrc_studio'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30

function studioPassword() {
  const fromEnv = process.env.STUDIO_PASSWORD?.trim()
  if (fromEnv) {
    return fromEnv
  }

  if (import.meta.env.DEV) {
    return 'concept'
  }

  return ''
}

export function studioSessionToken() {
  const password = studioPassword()
  if (!password) {
    return ''
  }

  return createHmac('sha256', password).update('mrc-studio').digest('hex')
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  if (a.length !== b.length) {
    return false
  }

  return timingSafeEqual(a, b)
}

export function passwordMatches(password: string) {
  const expected = studioPassword()
  if (!expected) {
    return false
  }

  return safeEqual(password, expected)
}

export function readCookie(request: Request, name: string) {
  const header = request.headers.get('cookie') ?? ''
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) {
      return rest.join('=')
    }
  }

  return ''
}

export function isStudioRequest(request: Request) {
  const token = studioSessionToken()
  if (!token) {
    return false
  }

  return safeEqual(readCookie(request, STUDIO_COOKIE), token)
}

export function studioCookieHeader(token: string, clear = false) {
  const parts = [
    `${STUDIO_COOKIE}=${clear ? '' : token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
  ]

  if (clear) {
    parts.push('Max-Age=0')
  } else {
    parts.push(`Max-Age=${COOKIE_MAX_AGE}`)
  }

  if (!import.meta.env.DEV) {
    parts.push('Secure')
  }

  return parts.join('; ')
}
