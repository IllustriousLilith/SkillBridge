// Panel mode: desktop-size screens that allow motion
export const PANELS_QUERY =
  '(prefers-reduced-motion: no-preference) and (min-width: 901px) and (min-height: 700px)'

// Everything else scrolls natively (exact opposite of PANELS_QUERY)
export const NATIVE_QUERY =
  '(prefers-reduced-motion: reduce), (max-width: 900px), (max-height: 699px)'

// Native scrolling, but motion allowed: scroll-triggered reveals run here
export const NATIVE_REVEAL_QUERY =
  '(prefers-reduced-motion: no-preference) and (max-width: 900px), (prefers-reduced-motion: no-preference) and (max-height: 699px)'