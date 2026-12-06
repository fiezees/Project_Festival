/**
 * Turns a pasted list of groups (typically a WhatsApp message) into teams.
 *
 *   POKDAN BIOFLOK 1
 *   Bukik kadik(bukik Lagan)
 *   1.Sabir munir
 *   2.yulidar
 *   ...
 *   POKDAN BERKAH 2
 *   ( Guo )
 *   1.Dio pranata
 *
 * Every run of numbered lines is one team's member list. The text lines just
 * before a run are its header: the group name and (optionally) its location.
 * Chit-chat lines such as "Ini yaa kak.." are ignored.
 */

const MEMBER_LINE = /^(\d{1,3})\s*[.):-]?\s*(.*\S)\s*$/;

function cleanSpaces(text) {
  return text.replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
}

/** "sabir munir" → "Sabir Munir"; keeps the rest of each word as typed. */
export function capitalizeWords(text) {
  return cleanSpaces(text).replace(/(^|[\s(/-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase());
}

/** "( Guo )" → "Guo"; "Bukik kadik(bukik Lagan)" → "Bukik Kadik (Bukik Lagan)". */
function cleanLocation(text) {
  let t = cleanSpaces(text);
  const wrapped = t.match(/^\((.*)\)$/);
  if (wrapped) t = wrapped[1].trim();
  t = t.replace(/\s*\(\s*/g, ' (').replace(/\s*\)/g, ')').trim();
  return capitalizeWords(t);
}

/** Member name from a numbered line, or null when the line is not one. */
export function parseMemberLine(line) {
  const m = cleanSpaces(line).match(MEMBER_LINE);
  if (!m) return null;
  const name = m[2].replace(/[.,;]+$/, '').trim();
  if (!name || /^\d+$/.test(name)) return null;
  return capitalizeWords(name);
}

/** One member per line; numbering ("1.", "2 ", "3)") is optional and stripped. */
export function parseMemberLines(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => parseMemberLine(line) || capitalizeWords(line))
    .filter(Boolean);
}

function isMostlyUppercase(text) {
  const letters = text.replace(/[^\p{L}]/gu, '');
  if (letters.length < 3) return false;
  const upper = letters.replace(/[^\p{Lu}]/gu, '').length;
  return upper / letters.length >= 0.8;
}

function headerToTeam(headerLines) {
  if (headerLines.length === 0) return { nama_tim: '', lokasi: '' };
  if (headerLines.length === 1) return { nama_tim: headerLines[0], lokasi: '' };

  const last = headerLines[headerLines.length - 1];
  // "(Guo)" on its own line is always the location.
  if (/^\(.*\)$/.test(last)) {
    return { nama_tim: headerLines[headerLines.length - 2], lokasi: cleanLocation(last) };
  }
  // Group names are usually written in CAPITALS; the line after it is the location.
  const nameIdx = headerLines.map(isMostlyUppercase).lastIndexOf(true);
  if (nameIdx !== -1) {
    const lokasi = headerLines[nameIdx + 1];
    return { nama_tim: headerLines[nameIdx], lokasi: lokasi ? cleanLocation(lokasi) : '' };
  }
  return { nama_tim: headerLines[headerLines.length - 2], lokasi: cleanLocation(last) };
}

export function parseTeamList(text) {
  const lines = String(text || '').split(/\r?\n/).map(cleanSpaces).filter(Boolean);
  const teams = [];
  let header = [];
  let current = null;

  for (const line of lines) {
    const member = parseMemberLine(line);
    if (member) {
      if (!current) {
        current = { ...headerToTeam(header), anggota: [] };
        teams.push(current);
        header = [];
      }
      current.anggota.push(member);
    } else {
      current = null;
      header.push(line);
    }
  }

  return teams
    .filter((t) => t.anggota.length > 0)
    .map((t, idx) => ({ ...t, nama_tim: t.nama_tim || `Kelompok ${idx + 1}` }));
}
