import { describe, expect, it } from 'vitest'
import { readTheme, themeUrl } from './theme'

describe('invitation design links', () => {
  it('keeps existing links and unknown values on the groom design', () => {
    for (const search of ['', '?theme=groom', '?theme=unknown', '?ref=bride']) {
      expect(readTheme(search)).toBe('groom')
    }
  })

  it('can change designs both ways without losing a section or other parameters', () => {
    const bride = themeUrl('https://example.org/invite/?ref=chat&theme=groom#gallery', 'bride')
    expect(bride).toBe('https://example.org/invite/?ref=chat&theme=bride#gallery')
    expect(readTheme(new URL(bride).search)).toBe('bride')
    expect(themeUrl(bride, 'groom')).toBe('https://example.org/invite/?ref=chat&theme=groom#gallery')
  })
})
