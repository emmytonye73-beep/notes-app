// Turn raw Supabase/network errors into messages that say what to do next.
export function friendlyError(error) {
  const msg = (error?.message || '').toLowerCase()
  if (msg.includes('failed to fetch') || msg.includes('networkerror'))
    return "Can't reach the server. Check your connection and try again."
  if (msg.includes('invalid login credentials')) return 'Email or password is wrong.'
  if (msg.includes('already registered')) return 'An account with this email already exists. Log in instead.'
  if (msg.includes('email not confirmed')) return 'Confirm your email first. Check your inbox for the link.'
  if (msg.includes('rate limit') || msg.includes('too many'))
    return 'Too many attempts. Wait a minute and try again.'
  if (msg.includes('permission denied') || msg.includes('row-level security'))
    return "You don't have permission to do that."
  if (msg.includes('check constraint'))
    return 'That note is too long. Shorten the title or body and save again.'
  if (msg.includes('json object requested')) return 'That note no longer exists. Refresh the page.'
  return error?.message || 'Something went wrong. Try again.'
}