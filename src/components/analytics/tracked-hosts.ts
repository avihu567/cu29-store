/**
 * Tracking scripts (Meta Pixel, Google tag) run only on the live domain, so
 * local development, the phone preview and Vercel previews send no events.
 * A JS regex literal, inlined into the loader scripts.
 */
export const TRACKED_HOSTS_REGEX = String.raw`/^(www\.)?cu29ritual\.com$/`;
