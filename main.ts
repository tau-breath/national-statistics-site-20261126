// NURI submission builder. The browser app is already plain static files;
// this program only packages the approved app and screenshot directories.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const outputRoot = resolve(projectRoot, outputDirectory);
const appSource = join(projectRoot, 'app');
const repositoryScreenshots = join(projectRoot, 'screenshots');
const repositoryHasImages = existsSync(repositoryScreenshots) && readdirSync(repositoryScreenshots).some((name) => /\.(png|jpe?g)$/i.test(name));
const screenshotSource = process.env.MAKEFUN_SCREENSHOT_DIR
  ? resolve(projectRoot, process.env.MAKEFUN_SCREENSHOT_DIR)
  : repositoryHasImages ? repositoryScreenshots : '/tmp/nuri-shots';
const appDestination = join(outputRoot, 'app');
const screenshotDestination = join(outputRoot, 'screenshots');

mkdirSync(outputRoot, { recursive: true });
rmSync(appDestination, { recursive: true, force: true });
rmSync(screenshotDestination, { recursive: true, force: true });
cpSync(appSource, appDestination, { recursive: true });
mkdirSync(screenshotDestination, { recursive: true });
if (repositoryHasImages && !process.env.MAKEFUN_SCREENSHOT_DIR) {
  cpSync(screenshotSource, screenshotDestination, { recursive: true });
} else {
  const packageShots = readdirSync(screenshotSource).filter((name) => /^package-.*\.(png|jpe?g)$/i.test(name)).sort();
  if (!packageShots.length) throw new Error(`No package-*.png screenshots in ${screenshotSource}`);
  for (const name of packageShots.slice(0, 4)) cpSync(join(screenshotSource, name), join(screenshotDestination, name));
}

writeFileSync(
  join(outputRoot, 'dossier.json'),
  buildDossier(outputRoot, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`NURI packaged at ${outputRoot}`);
