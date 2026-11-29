import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'client-watch/src/**/*.test.ts', 'client-games/src/**/*.test.ts', 'client-trips/src/**/*.test.ts', 'client-play/src/**/*.test.ts', 'client-talks/src/**/*.test.ts', 'client-xmas/src/**/*.test.ts', 'client-time/src/**/*.test.ts', 'client-home/src/**/*.test.ts', 'client-proto/src/**/*.test.ts', 'client-me/src/**/*.test.ts', 'client-admin/src/**/*.test.ts', 'packages/config/src/**/*.test.ts', 'packages/dungeon-engine/src/**/*.test.ts'],
  },
})
