import { describe, expect, it } from 'vitest'
import { bannersShown } from './banners'

const player = { pathname: '/', admin: false, viewingAs: false }
const admin = { pathname: '/', admin: true, viewingAs: false }

describe('banners and the finale', () => {
  it('leaves a player only the finale banner while it is on', () => {
    expect(bannersShown({ ...player, finale: true })).toEqual({ finale: true, news: false })
    expect(bannersShown({ ...player, pathname: '/play', finale: true })).toEqual({ finale: false, news: false })
  })
  it('shows the usual banners while it is off', () => {
    expect(bannersShown({ ...player, finale: false })).toEqual({ finale: false, news: true })
  })
  it('shows nothing when /play opens, before the server has answered', () => {
    for (const who of [player, admin]) {
      expect(bannersShown({ ...who, pathname: '/play', finale: undefined })).toEqual({ finale: false, news: false })
    }
    expect(bannersShown({ ...player, finale: undefined })).toEqual({ finale: false, news: false })
  })
  it('hides them in View As too, and leaves the admin\'s own screens alone', () => {
    expect(bannersShown({ ...admin, viewingAs: true, finale: true })).toEqual({ finale: false, news: false })
    expect(bannersShown({ ...admin, finale: true })).toEqual({ finale: false, news: true })
  })
})
