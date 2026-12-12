import type { Config } from '@react-router/dev/config';
import { publicPaths } from './app/lib/public-paths.ts';

export default {
  ssr: false,
  prerender: [...publicPaths, '/404', '/vi/404'],
} satisfies Config;
