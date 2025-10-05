import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to the images directory
const IMAGES_DIR = path.join(__dirname, '../public/images');
const MANIFEST_PATH = path.join(IMAGES_DIR, 'manifest.json');

const MONTH_ORDER = {
    january: 1,
    february: 2,
    march: 3,
    april: 4,
    may: 5,
    june: 6,
    july: 7,
    august: 8,
    september: 9,
    october: 10,
    november: 11,
    december: 12
};

const SESSION_ORDER = [
    'saturday-morning',
    'saturday-afternoon',
    'saturday-evening',
    'sunday-morning',
    'sunday-afternoon'
];

function formatDisplayName(dirName) {
    return dirName
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function formatConferenceName(dirName) {
    const [year, month] = dirName.split('-');
    if (year && month) {
        const monthName = month.charAt(0).toUpperCase() + month.slice(1);
        return `${monthName} ${year}`;
    }
    return formatDisplayName(dirName);
}

function parseConferenceSortKey(dirName) {
    const [year, month] = dirName.split('-');
    const yearNumber = Number.parseInt(year, 10);
    const monthNumber = month ? MONTH_ORDER[month.toLowerCase()] ?? 0 : 0;
    return { year: Number.isNaN(yearNumber) ? 0 : yearNumber, month: monthNumber };
}

function getDirectories(root) {
    if (!fs.existsSync(root)) {
        return [];
    }

    return fs
        .readdirSync(root)
        .filter(name => fs.statSync(path.join(root, name)).isDirectory());
}

function readPairs(conferenceId, sessionId) {
    const sessionPath = path.join(IMAGES_DIR, conferenceId, sessionId);
    const files = fs.readdirSync(sessionPath);
    const pairs = {};

    files.forEach(file => {
        const match = file.match(/^(\d+)-(text|image)\.(jpg|jpeg|png)$/i);
        if (!match) return;

        const [, pairNumber, cardType] = match;
        if (!pairs[pairNumber]) {
            pairs[pairNumber] = {};
        }

        pairs[pairNumber][cardType] = `/images/${conferenceId}/${sessionId}/${file}`;
    });

    return Object.entries(pairs)
        .filter(([, pair]) => pair.text && pair.image)
        .map(([pairNumber, pair]) => ({
            id: Number.parseInt(pairNumber, 10),
            text: pair.text,
            image: pair.image
        }))
        .sort((a, b) => a.id - b.id);
}

function generateManifest() {
    if (!fs.existsSync(IMAGES_DIR)) {
        fs.mkdirSync(IMAGES_DIR, { recursive: true });
        console.log(`Created directory: ${IMAGES_DIR}`);
    }

    const conferenceDirs = getDirectories(IMAGES_DIR);

    if (conferenceDirs.length === 0) {
        console.error('No conference directories found in the images directory');
        return;
    }

    const conferences = [];
    let totalPairs = 0;

    conferenceDirs.forEach(conferenceId => {
        const sessionDirs = getDirectories(path.join(IMAGES_DIR, conferenceId));

        if (sessionDirs.length === 0) {
            console.warn(`Warning: Conference "${conferenceId}" has no sessions.`);
            return;
        }

        const sessions = sessionDirs
            .map(sessionId => {
                const pairs = readPairs(conferenceId, sessionId);

                if (pairs.length === 0) {
                    console.warn(`Warning: Session "${conferenceId}/${sessionId}" has no valid card pairs.`);
                    return null;
                }

                totalPairs += pairs.length;
                console.log(`Found ${pairs.length} pairs in session "${conferenceId}/${sessionId}"`);

                return {
                    id: sessionId,
                    name: formatDisplayName(sessionId),
                    pairs
                };
            })
            .filter(Boolean)
            .sort((a, b) => {
                const orderA = SESSION_ORDER.indexOf(a.id);
                const orderB = SESSION_ORDER.indexOf(b.id);
                if (orderA !== -1 && orderB !== -1) return orderA - orderB;
                if (orderA !== -1) return -1;
                if (orderB !== -1) return 1;
                return a.id.localeCompare(b.id);
            });

        if (sessions.length === 0) {
            console.warn(`Warning: Conference "${conferenceId}" has no sessions with valid pairs.`);
            return;
        }

        conferences.push({
            id: conferenceId,
            name: formatConferenceName(conferenceId),
            sessions
        });
    });

    conferences.sort((a, b) => {
        const keyA = parseConferenceSortKey(a.id);
        const keyB = parseConferenceSortKey(b.id);

        if (keyA.year !== keyB.year) return keyB.year - keyA.year;
        if (keyA.month !== keyB.month) return keyB.month - keyA.month;
        return a.id.localeCompare(b.id);
    });

    const manifest = {
        conferences
    };

    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
    console.log(`Manifest generated with ${manifest.conferences.length} conferences and ${totalPairs} total pairs`);
}

generateManifest();
