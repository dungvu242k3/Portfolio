import { statSync } from 'node:fs';
import { resolve } from 'node:path';
import { profile } from '../app/content/profile.ts';
import { projects } from '../app/content/projects.ts';
import { site } from '../app/content/site.ts';
import { validateContent } from '../app/lib/content-validation.ts';

const mode = process.argv[2] ?? 'preview';
if (mode !== 'preview' && mode !== 'release') {
  console.error('Usage: npm run check:content -- [preview|release]');
  process.exit(1);
}

const { errors, warnings } = validateContent(
  profile,
  projects,
  { ...site, origin: process.env.PUBLIC_SITE_URL?.trim() || site.origin },
  {
    mode,
    assetExists: (path) => statSync(resolve('public', path.slice(1)), { throwIfNoEntry: false })?.isFile() ?? false,
  },
);

for (const warning of warnings) console.warn(`Pending: ${warning}`);
for (const error of errors) console.error(`Error: ${error}`);
if (errors.length) {
  process.exitCode = 1;
} else {
  console.log(`Content validation passed (${mode}, ${projects.length} projects, ${warnings.length} pending items).`);
}
