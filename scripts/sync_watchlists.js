const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'data.json');
const AL_BEKEKEN_PATH = path.join(ROOT, 'DOCS', 'data', 'al_bekeken.md');
const TE_BEKIJKEN_PATH = path.join(ROOT, 'DOCS', 'data', 'te_bekijken.md');
const SHORTLIST_PATH = path.join(ROOT, 'DOCS', 'data', 'shortlist.md');

// Normalize a title for matching, optionally stripping trailing parentheticals.
function normalizeTitle(title, stripParens = false) {
    let t = title;
    if (stripParens) {
        t = t.replace(/\s*\([^)]*\)\s*/g, ' ');
    }
    return t.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Parse a markdown watchlist into { header, sections: [{ title, lines }] }.
function parseMarkdownSections(content) {
    const lines = content.split(/\r?\n/);
    const headerLines = [];
    const sections = [];
    let currentSection = null;

    for (const line of lines) {
        if (line.startsWith('## ')) {
            if (currentSection) {
                sections.push(currentSection);
            }
            currentSection = {
                title: line.slice(3).trim(),
                lines: [line]
            };
        } else if (currentSection) {
            currentSection.lines.push(line);
        } else {
            headerLines.push(line);
        }
    }
    if (currentSection) {
        sections.push(currentSection);
    }

    // Trim trailing empty lines from each section
    for (const sec of sections) {
        while (sec.lines.length > 0 && sec.lines[sec.lines.length - 1].trim() === '') {
            sec.lines.pop();
        }
    }

    return { headerLines, sections };
}

// Format a data.json anime entry as a markdown section.
function formatAnimeSection(anime) {
    const lines = [`## ${anime.title}`];
    if (Array.isArray(anime.items)) {
        for (const item of anime.items) {
            const typeLabel = item.type || 'SERIE';
            const eps = item.episodesCount ? ` - ${item.episodesCount} eps` : '';
            lines.push(`- [ ] ${item.title} (${typeLabel}${eps})`);
        }
    }
    return {
        title: anime.title,
        lines
    };
}

// Find matching anime in data.json for a markdown section title.
function findAnimeForSection(sectionTitle, data) {
    const exactNorm = normalizeTitle(sectionTitle, false);
    let match = data.find(a => normalizeTitle(a.title, false) === exactNorm);
    if (match) return match;

    const strippedNorm = normalizeTitle(sectionTitle, true);
    match = data.find(a => normalizeTitle(a.title, true) === strippedNorm);
    return match || null;
}

// Check if a data.json anime already exists in a list of markdown sections.
function hasSectionForAnime(anime, sections) {
    const exactNorm = normalizeTitle(anime.title, false);
    const strippedNorm = normalizeTitle(anime.title, true);
    return sections.some(sec => {
        const sExact = normalizeTitle(sec.title, false);
        const sStripped = normalizeTitle(sec.title, true);
        return sExact === exactNorm || sStripped === strippedNorm;
    });
}

// Serialize header and sections back to markdown with CRLF.
function serializeMarkdown(headerLines, sections) {
    const parts = [];
    const trimmedHeader = [...headerLines];
    while (trimmedHeader.length > 0 && trimmedHeader[trimmedHeader.length - 1].trim() === '') {
        trimmedHeader.pop();
    }
    if (trimmedHeader.length > 0) {
        parts.push(trimmedHeader.join('\r\n'));
    }
    for (const sec of sections) {
        parts.push(sec.lines.join('\r\n'));
    }
    return parts.join('\r\n\r\n') + '\r\n';
}

// Synchronize al_bekeken.md, te_bekijken.md, and shortlist.md with data.json.
function main() {
    const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
    const alRaw = fs.readFileSync(AL_BEKEKEN_PATH, 'utf8');
    const teRaw = fs.readFileSync(TE_BEKIJKEN_PATH, 'utf8');

    const alParsed = parseMarkdownSections(alRaw);
    const teParsed = parseMarkdownSections(teRaw);

    const movedTitles = [];
    const addedTitles = [];
    const remainingTe = [];

    for (const sec of teParsed.sections) {
        const anime = findAnimeForSection(sec.title, data);
        if (anime && anime.status === 1) {
            if (!hasSectionForAnime(anime, alParsed.sections)) {
                alParsed.sections.push(sec);
            }
            movedTitles.push(sec.title);
        } else {
            remainingTe.push(sec);
        }
    }

    for (const anime of data) {
        if (anime.status === 1 && !hasSectionForAnime(anime, alParsed.sections)) {
            alParsed.sections.push(formatAnimeSection(anime));
            addedTitles.push(anime.title);
        }
    }

    fs.writeFileSync(AL_BEKEKEN_PATH, serializeMarkdown(alParsed.headerLines, alParsed.sections), 'utf8');
    fs.writeFileSync(TE_BEKIJKEN_PATH, serializeMarkdown(teParsed.headerLines, remainingTe), 'utf8');

    const sortedTitles = data
        .map(a => a.title)
        .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
    const shortlistContent = '# Anime Shortlist (alphabetic order)\r\n\r\n' +
        sortedTitles.map(t => `- ${t}`).join('\r\n') + '\r\n';
    fs.writeFileSync(SHORTLIST_PATH, shortlistContent, 'utf8');

    console.log(`Moved from te_bekijken.md to al_bekeken.md (${movedTitles.length}):`, movedTitles);
    console.log(`Added directly to al_bekeken.md (${addedTitles.length}):`, addedTitles);
    console.log(`Updated shortlist.md with ${sortedTitles.length} titles.`);
}

main();
