import type { Config } from '@react-router/dev/config';
import { publicPaths } from './app/lib/public-paths.ts';

export default {
  ssr: false,
  prerender: [...publicPaths, '/vi', '/404', '/en/404'],
} satisfies Config;
