// Downloads book covers from OpenLibrary into public/covers/ and writes
// src/data/covers.json so the site never fetches covers at runtime.
// Run after adding a book: npm run fetch-covers
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clubData } from '../src/data/books.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const coversDir = path.join(root, 'public', 'covers');
const manifestPath = path.join(root, 'src', 'data', 'covers.json');

const exists = (p) => access(p).then(() => true, () => false);

async function findCoverId(title, author) {
    const q = `title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}&limit=1&fields=cover_i`;
    const res = await fetch(`https://openlibrary.org/search.json?${q}`);
    if (!res.ok) throw new Error(`search failed (${res.status})`);
    const data = await res.json();
    return data.docs?.[0]?.cover_i ?? null;
}

async function main() {
    await mkdir(coversDir, { recursive: true });
    const manifest = {};

    const targets = [...clubData.books.map(b => ({ ...b, slug: String(b.id) }))];
    if (clubData.nextMeeting) targets.push({ ...clubData.nextMeeting, slug: 'next' });

    for (const t of targets) {
        const key = `${t.title}-${t.author}`;
        const file = path.join(coversDir, `${t.slug}.jpg`);
        const publicPath = `/covers/${t.slug}.jpg`;

        if (await exists(file)) {
            manifest[key] = publicPath;
            console.log(`✓ ${t.title} (cached)`);
            continue;
        }
        try {
            const coverId = await findCoverId(t.title, t.author);
            if (!coverId) {
                manifest[key] = null; // definitively no cover on OpenLibrary
                console.log(`– ${t.title}: no cover found`);
                continue;
            }
            const img = await fetch(`https://covers.openlibrary.org/b/id/${coverId}-L.jpg`);
            if (!img.ok) throw new Error(`download failed (${img.status})`);
            await writeFile(file, Buffer.from(await img.arrayBuffer()));
            manifest[key] = publicPath;
            console.log(`✓ ${t.title}`);
        } catch (err) {
            // Leave the key out of the manifest so the site falls back to runtime fetch
            console.warn(`✗ ${t.title}: ${err.message}`);
        }
        await new Promise(r => setTimeout(r, 400)); // be polite to OpenLibrary
    }

    await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
    console.log(`\nWrote ${manifestPath} (${Object.keys(manifest).length} entries)`);
}

main().catch(err => { console.error(err); process.exit(1); });
