/**
 * Creates the image sizes used on the Projects page.
 *
 * Usage:  node tools/resize-images.js images/new-project.png
 * Output: WebP files in images/projects, and an <img> tag to paste into projects.html
 *
 * Accepts one or more PNG files. The sharp-cli package is downloaded by npx when needed.
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const OUTPUT_FOLDER = 'images/projects';
const THUMBNAIL_WIDTH = 240;
const IMAGE_WIDTHS = [800, 1600];
const QUALITY = 84;

function getPngSize (file) {
  const header = fs.readFileSync(file).subarray(0, 24);
  if (header.toString('latin1', 1, 4) !== 'PNG') {
    throw new Error(`${file} is not a PNG file`);
  }
  return { width: header.readUInt32BE(16), height: header.readUInt32BE(20) };
}

function createImage (file, width) {
  const name = path.basename(file, path.extname(file));
  const output = `${OUTPUT_FOLDER}/${name}-${width}.webp`;
  execSync(`npx -y sharp-cli -i "${file}" -o "${output}" -f webp -q ${QUALITY} resize ${width}`);
  return output;
}

function resizeImage (file) {
  const original = getPngSize(file);

  // Images are never enlarged, so small originals get fewer sizes
  const widths = [...new Set(IMAGE_WIDTHS.map(width => Math.min(width, original.width)))];
  const largest = widths.at(-1);
  const height = Math.round(original.height * largest / original.width);

  const thumbnail = createImage(file, Math.min(THUMBNAIL_WIDTH, original.width));
  const images = widths.map(width => ({ width, src: createImage(file, width) }));
  const srcset = images.map(({ src, width }) => `${src} ${width}w`).join(', ');

  console.log(`\nThumbnail: ${thumbnail}`);
  console.log(`<img src="${images.at(-1).src}" srcset="${srcset}" sizes="(width >= 801px) 57vw, 92vw" width="${largest}" height="${height}" alt="" loading="lazy">`);
}

const files = process.argv.slice(2);
if (files.length === 0) {
  console.log('Usage: node tools/resize-images.js images/new-project.png');
} else {
  fs.mkdirSync(OUTPUT_FOLDER, { recursive: true });
  files.forEach(resizeImage);
}
