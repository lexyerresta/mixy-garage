// Converts PNG/JPG files in public/items to WebP and updates public/item-images.json.
// Images are served without Vercel's optimizer, so run this after adding new ones:
//   node optimize-images.js
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ITEMS_DIR = path.join(__dirname, 'public/items');
const MAPPING_PATH = path.join(__dirname, 'public/item-images.json');
const MAX_WIDTH = 600;

async function main() {
    const mapping = JSON.parse(fs.readFileSync(MAPPING_PATH, 'utf8'));
    const files = fs.readdirSync(ITEMS_DIR).filter(f => /\.(png|jpe?g)$/i.test(f));
    const renamed = {};
    let before = 0;
    let after = 0;

    for (const file of files) {
        const source = path.join(ITEMS_DIR, file);
        const output = file.replace(/\.[^.]+$/, '.webp');
        const info = await sharp(source)
            .resize({ width: MAX_WIDTH, withoutEnlargement: true })
            .webp({ quality: 85 })
            .toFile(path.join(ITEMS_DIR, output));

        before += fs.statSync(source).size;
        after += info.size;
        renamed[`/items/${file}`] = `/items/${output}`;
    }

    for (const [name, url] of Object.entries(mapping)) {
        if (renamed[url]) mapping[name] = renamed[url];
    }
    fs.writeFileSync(MAPPING_PATH, JSON.stringify(mapping, null, 2));
    files.forEach(file => fs.unlinkSync(path.join(ITEMS_DIR, file)));

    console.log(`Converted ${files.length} images: ${Math.round(before / 1024)} kB -> ${Math.round(after / 1024)} kB`);
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
