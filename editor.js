/**
 * NBA Live '96 (Sega Genesis) Roster & ROM Core Engine (editor.js)
 * Works locally in browser (Uint8Array / CSV / XLS export / CSV-to-ROM injection / Genesis checksum).
 */

export const POINTER_TABLE_OFFSET = 0x09ae82;
export const PLAYER_COUNT = 470;
export const CHECKSUM_OFFSET = 0x018e;
export const CHECKSUM_START_OFFSET = 0x000200;

export const ROSTER_SEQ_START_OFFSET = 0x09b60e;
export const ROSTER_SEQ_MAX_OFFSET = 0x09bd00;
export const ROSTER_SEQ_SENTINEL = 0x01ff;

export const PLAYER_SCHEMA = [
  { key: "JerseyNumber:1", name: "JerseyNumber", size: 1, type: "uint" },
  { key: "Position:1", name: "Position", size: 1, type: "uint" },
  { key: "Height:1", name: "Height", size: 1, type: "uint" },
  { key: "Weight:1:+100", name: "Weight", size: 1, type: "uint_plus_100" },
  { key: "School:1", name: "School", size: 1, type: "uint" },
  { key: "SkinTone:1", name: "SkinTone", size: 1, type: "uint" },
  { key: "?:1", name: "?:1", size: 1, type: "uint" },
  { key: "?:1.1", name: "?:1.1", size: 1, type: "uint" },
  { key: "Sequence:2", name: "Sequence", size: 2, type: "uint" },
  { key: "?:1.2", name: "?:1.2", size: 1, type: "uint" },
  { key: "FieldGoal:1", name: "FieldGoal", size: 1, type: "uint" },
  { key: "ThreePoint:1", name: "ThreePoint", size: 1, type: "uint" },
  { key: "FreeThrow:1", name: "FreeThrow", size: 1, type: "uint" },
  { key: "Dunk:1", name: "Dunk", size: 1, type: "uint" },
  { key: "Steal:1", name: "Steal", size: 1, type: "uint" },
  { key: "Block:1", name: "Block", size: 1, type: "uint" },
  { key: "OffRebound:1", name: "OffRebound", size: 1, type: "uint" },
  { key: "DefRebound:1", name: "DefRebound", size: 1, type: "uint" },
  { key: "BallControl:1", name: "BallControl", size: 1, type: "uint" },
  { key: "DefAware:1", name: "DefAware", size: 1, type: "uint" },
  { key: "Speed:1", name: "Speed", size: 1, type: "uint" },
  { key: "Agility:1", name: "Agility", size: 1, type: "uint" },
  { key: "Jump:1", name: "Jump", size: 1, type: "uint" },
  { key: "Dribble:1", name: "Dribble", size: 1, type: "uint" },
  { key: "OffAware:1", name: "OffAware", size: 1, type: "uint" },
  { key: "?:1.3", name: "?:1.3", size: 1, type: "uint" },
  { key: "?:1.4", name: "?:1.4", size: 1, type: "uint" },
  { key: "Overall:1", name: "Overall", size: 1, type: "uint" },
  { key: "?:1.5", name: "?:1.5", size: 1, type: "uint" },
  { key: "?:1.6", name: "?:1.6", size: 1, type: "uint" },
  { key: "?:1.7", name: "?:1.7", size: 1, type: "uint" },
  { key: "?:1.8", name: "?:1.8", size: 1, type: "uint" },
  { key: "?:1.9", name: "?:1.9", size: 1, type: "uint" },
  { key: "?:1.10", name: "?:1.10", size: 1, type: "uint" },
  { key: "?:1.11", name: "?:1.11", size: 1, type: "uint" },
  { key: "?:1.12", name: "?:1.12", size: 1, type: "uint" },
  { key: "?:1.13", name: "?:1.13", size: 1, type: "uint" },
  { key: "Games:1", name: "Games", size: 1, type: "uint" },
  { key: "Starts:1", name: "Starts", size: 1, type: "uint" },
  { key: "Minutes:2", name: "Minutes", size: 2, type: "uint" },
  { key: "FieldGoals:2", name: "FieldGoals", size: 2, type: "uint" },
  { key: "FieldGoalAttempts:2", name: "FieldGoalAttempts", size: 2, type: "uint" },
  { key: "ThreePointers:2", name: "ThreePointers", size: 2, type: "uint" },
  { key: "ThreePointAttempts:2", name: "ThreePointAttempts", size: 2, type: "uint" },
  { key: "FreeThrows:2", name: "FreeThrows", size: 2, type: "uint" },
  { key: "reeThrowAttempts:2", name: "FreeThrowAttempts", size: 2, type: "uint" },
  { key: "OffRebounds:2", name: "OffRebounds", size: 2, type: "uint" },
  { key: "DefRebounds:2", name: "DefRebounds", size: 2, type: "uint" },
  { key: "Assists:2", name: "Assists", size: 2, type: "uint" },
  { key: "Steals:2", name: "Steals", size: 2, type: "uint" },
  { key: "TurnOvers:2", name: "TurnOvers", size: 2, type: "uint" },
  { key: "Blocks:2", name: "Blocks", size: 2, type: "uint" },
  { key: "Points:2", name: "Points", size: 2, type: "uint" },
  { key: "?:1.14", name: "?:1.14", size: 1, type: "uint" },
  { key: "?:1.15", name: "?:1.15", size: 1, type: "uint" },
  { key: "Fouls:2", name: "Fouls", size: 2, type: "uint" },
  { key: "?:1.16", name: "?:1.16", size: 1, type: "uint" },
  { key: "?:1.17", name: "?:1.17", size: 1, type: "uint" },
  { key: "?:1.18", name: "?:1.18", size: 1, type: "uint" },
  { key: "?:1.19", name: "?:1.19", size: 1, type: "uint" },
  { key: "?:1.20", name: "?:1.20", size: 1, type: "uint" },
  { key: "?:1.21", name: "?:1.21", size: 1, type: "uint" },
  { key: "?:1.22", name: "?:1.22", size: 1, type: "uint" },
  { key: "?:1.23", name: "?:1.23", size: 1, type: "uint" },
  { key: "?:1.24", name: "?:1.24", size: 1, type: "uint" },
  { key: "?:1.25", name: "?:1.25", size: 1, type: "uint" },
  { key: "?:1.26", name: "?:1.26", size: 1, type: "uint" },
  { key: "?:1.27", name: "?:1.27", size: 1, type: "uint" },
  { key: "?:1.28", name: "?:1.28", size: 1, type: "uint" },
  { key: "?:1.29", name: "?:1.29", size: 1, type: "uint" },
  { key: "?:1.30", name: "?:1.30", size: 1, type: "uint" },
  { key: "?:1.31", name: "?:1.31", size: 1, type: "uint" },
  { key: "?:1.32", name: "?:1.32", size: 1, type: "uint" },
  { key: "?:1.33", name: "?:1.33", size: 1, type: "uint" },
  { key: "?:1.34", name: "?:1.34", size: 1, type: "uint" },
  { key: "?:1.35", name: "?:1.35", size: 1, type: "uint" },
  { key: "?:1.36", name: "?:1.36", size: 1, type: "uint" },
  { key: "?:1.37", name: "?:1.37", size: 1, type: "uint" },
  { key: "?:1.38", name: "?:1.38", size: 1, type: "uint" },
  { key: "?:1.39", name: "?:1.39", size: 1, type: "uint" },
  { key: "?:1.40", name: "?:1.40", size: 1, type: "uint" },
  { key: "?:1.41", name: "?:1.41", size: 1, type: "uint" },
  { key: "?:1.42", name: "?:1.42", size: 1, type: "uint" },
  { key: "?:1.43", name: "?:1.43", size: 1, type: "uint" },
  { key: "LastName:ascii", name: "LastName", size: null, type: "ascii" },
  { key: "FirstName:ascii", name: "FirstName", size: null, type: "ascii" }
];

function readUint16BE(buf, offset) {
  return ((buf[offset] << 8) | buf[offset + 1]) >>> 0;
}

function writeUint16BE(buf, offset, val) {
  buf[offset] = (val >>> 8) & 0xff;
  buf[offset + 1] = val & 0xff;
}

function readUint32BE(buf, offset) {
  return (
    ((buf[offset] << 24) |
      (buf[offset + 1] << 16) |
      (buf[offset + 2] << 8) |
      buf[offset + 3]) >>> 0
  );
}

function readNullTerminatedLatin1(buf, offset) {
  let end = offset;
  while (end < buf.length && buf[end] !== 0x00) {
    end++;
  }
  const bytes = buf.subarray(offset, end);
  let str = "";
  for (let i = 0; i < bytes.length; i++) {
    str += String.fromCharCode(bytes[i]);
  }
  return { value: str, nextOffset: end < buf.length ? end + 1 : end };
}

function encodeLatin1NullTerminated(str) {
  const s = String(str ?? "");
  const out = new Uint8Array(s.length + 1);
  for (let i = 0; i < s.length; i++) {
    out[i] = s.charCodeAt(i) & 0xff;
  }
  out[s.length] = 0x00;
  return out;
}

export function calculateGenesisChecksum(romBytes) {
  let sum = 0;
  const limit = romBytes.length - (romBytes.length % 2);
  for (let i = CHECKSUM_START_OFFSET; i < limit; i += 2) {
    sum = (sum + readUint16BE(romBytes, i)) & 0xffff;
  }
  return sum;
}

export function updateGenesisChecksum(romBytes) {
  const copy = new Uint8Array(romBytes);
  const csum = calculateGenesisChecksum(copy);
  writeUint16BE(copy, CHECKSUM_OFFSET, csum);
  return { rom: copy, checksum: csum };
}

export function parseRosterFromRom(romBytes) {
  const players = [];
  for (let seq = 0; seq < PLAYER_COUNT; seq++) {
    const ptrOffset = POINTER_TABLE_OFFSET + seq * 4;
    const recordStart = readUint32BE(romBytes, ptrOffset);
    let cursor = recordStart;
    const record = { _romStart: recordStart, _romEnd: null, _maxNameBytes: null };

    for (const field of PLAYER_SCHEMA) {
      if (field.type === "ascii") {
        if (field.key === "LastName:ascii") {
          record._nameStart = cursor;
        }
        const parsedStr = readNullTerminatedLatin1(romBytes, cursor);
        record[field.key] = parsedStr.value;
        cursor = parsedStr.nextOffset;
      } else if (field.size === 1) {
        const rawVal = romBytes[cursor];
        record[field.key] = field.type === "uint_plus_100" ? rawVal + 100 : rawVal;
        cursor += 1;
      } else if (field.size === 2) {
        record[field.key] = readUint16BE(romBytes, cursor);
        cursor += 2;
      }
    }

    record._romEnd = cursor;
    if (seq < PLAYER_COUNT - 1) {
      const nextStart = readUint32BE(romBytes, POINTER_TABLE_OFFSET + (seq + 1) * 4);
      record._maxNameBytes = Math.max(0, nextStart - record._nameStart);
    } else {
      record._maxNameBytes = cursor - record._nameStart;
    }

    players.push(record);
  }
  return players;
}

export function exportRosterToCsv(players) {
  const headers = PLAYER_SCHEMA.map((f) => f.key);
  const escapeCsvCell = (val) => {
    const str = String(val ?? "");
    if (str.includes('"') || str.includes(",") || str.includes("\n") || str.includes("\r")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [headers.join(",")];
  for (const p of players) {
    const row = headers.map((col) => escapeCsvCell(p[col]));
    lines.push(row.join(","));
  }
  return lines.join("\n");
}

export function exportRosterToXls(players) {
  const headers = PLAYER_SCHEMA.map((f) => f.key);
  const escapeXml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  let xml =
    '<?xml version="1.0"?>\n' +
    '<?mso-application progid="Excel.Sheet"?>\n' +
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" ' +
    'xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n' +
    '<Worksheet ss:Name="Roster">\n<Table>\n<Row>';

  for (const h of headers) {
    xml += `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`;
  }
  xml += "</Row>\n";

  for (const p of players) {
    xml += "<Row>";
    for (const f of PLAYER_SCHEMA) {
      const val = p[f.key] ?? "";
      const isNum = f.type !== "ascii" && val !== "" && !Number.isNaN(Number(val));
      const dataType = isNum ? "Number" : "String";
      xml += `<Cell><Data ss:Type="${dataType}">${escapeXml(val)}</Data></Cell>`;
    }
    xml += "</Row>\n";
  }

  xml += "</Table>\n</Worksheet>\n</Workbook>";
  return xml;
}

export function parseRosterFromCsv(csvText) {
  const rows = [];
  let curRow = [];
  let curField = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"') {
        if (csvText[i + 1] === '"') {
          curField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        curField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      curRow.push(curField);
      curField = "";
    } else if (ch === "\n") {
      curRow.push(curField.replace(/\r$/, ""));
      rows.push(curRow);
      curRow = [];
      curField = "";
    } else {
      curField += ch;
    }
  }
  if (curField.length > 0 || curRow.length > 0) {
    curRow.push(curField.replace(/\r$/, ""));
    rows.push(curRow);
  }

  const nonEmptyRows = rows.filter((r) => r.some((cell) => cell.trim() !== ""));
  if (nonEmptyRows.length < 2) {
    throw new Error("CSV must include a header row and at least one player row.");
  }

  const headerRow = nonEmptyRows[0];
  const players = [];

  for (let rIdx = 1; rIdx < nonEmptyRows.length; rIdx++) {
    const cells = nonEmptyRows[rIdx];
    const rec = {};
    for (let cIdx = 0; cIdx < PLAYER_SCHEMA.length; cIdx++) {
      const field = PLAYER_SCHEMA[cIdx];
      const colName = headerRow[cIdx] ?? field.key;
      const rawCell = cells[cIdx] ?? "";
      if (field.type === "ascii") {
        rec[colName] = rawCell;
        rec[field.key] = rawCell;
      } else {
        const parsedNum = parseInt(rawCell, 10);
        const safeNum = Number.isNaN(parsedNum) ? 0 : parsedNum;
        rec[colName] = safeNum;
        rec[field.key] = safeNum;
      }
    }
    players.push(rec);
  }

  return players;
}

export function applyRosterCsvToRom(baseRomBytes, csvPlayers, options = { strictNameLength: true }) {
  const romCopy = new Uint8Array(baseRomBytes);
  const existingMap = parseRosterFromRom(romCopy);
  const warnings = [];
  const errors = [];

  const seenSeq = new Set();
  for (const p of csvPlayers) {
    const seq = Number(p["Sequence:2"]);
    if (seenSeq.has(seq)) {
      errors.push(`Duplicate Sequence ID detected: ${seq}`);
    }
    seenSeq.add(seq);
  }

  for (const p of csvPlayers) {
    const seq = Number(p["Sequence:2"]);
    if (Number.isNaN(seq) || seq < 0 || seq >= PLAYER_COUNT) {
      warnings.push(`Skipping out-of-range Sequence ID: ${p["Sequence:2"]}`);
      continue;
    }

    const baseInfo = existingMap[seq];
    const recordStart = readUint32BE(romCopy, POINTER_TABLE_OFFSET + seq * 4);
    let cursor = recordStart;

    for (const field of PLAYER_SCHEMA) {
      if (field.type === "ascii") {
        if (field.key === "LastName:ascii") {
          const lastBytes = encodeLatin1NullTerminated(p["LastName:ascii"]);
          const firstBytes = encodeLatin1NullTerminated(p["FirstName:ascii"]);
          const totalNameBytes = lastBytes.length + firstBytes.length;

          if (totalNameBytes > baseInfo._maxNameBytes) {
            const msg = `Seq ${seq} (${p["LastName:ascii"]}, ${p["FirstName:ascii"]}) name bytes (${totalNameBytes}) exceed available span (${baseInfo._maxNameBytes}).`;
            if (options.strictNameLength) {
              errors.push(msg);
              break;
            } else {
              warnings.push(msg);
            }
          }

          romCopy.set(lastBytes, cursor);
          cursor += lastBytes.length;
          romCopy.set(firstBytes, cursor);
          cursor += firstBytes.length;
        }
      } else if (field.size === 1) {
        let val = Number(p[field.key] ?? 0);
        if (field.type === "uint_plus_100") {
          val = val - 100;
        }
        romCopy[cursor] = Math.max(0, Math.min(255, val)) & 0xff;
        cursor += 1;
      } else if (field.size === 2) {
        const val = Number(p[field.key] ?? 0);
        writeUint16BE(romCopy, cursor, Math.max(0, Math.min(65535, val)));
        cursor += 2;
      }
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors, warnings, rom: null, checksum: null };
  }

  const { rom: finalRom, checksum } = updateGenesisChecksum(romCopy);
  return { ok: true, errors, warnings, rom: finalRom, checksum };
}

export const TEAM_BLOCK_OFFSETS = [
  0x09bcec, 0x09bd2c, 0x09bd6c, 0x09bdca, 0x09be0a, 0x09be52, 0x09bea6, 0x09bf02,
  0x09bf4a, 0x09bfac, 0x09bfee, 0x09c034, 0x09c09c, 0x09c0e0, 0x09c12a, 0x09c182,
  0x09c1ce, 0x09c22e, 0x09c276, 0x09c2c8, 0x09c312, 0x09c350, 0x09c39a, 0x09c3e0,
  0x09c436, 0x09c47c, 0x09c4be, 0x09c504, 0x09c54c, 0x09c590, 0x09c5e2, 0x09c62e,
  0x09c666, 0x09c69e, 0x09c6d6
];

export const TEAM_FIELDS = ["Name1", "City", "Stadium", "Location", "Name2"];

export function parseTeamsFromRom(romBytes) {
  const teams = [];
  TEAM_BLOCK_OFFSETS.forEach((blockOffset, index) => {
    const ptrs = [];
    for (let i = 0; i < 5; i++) {
      ptrs.push(readUint32BE(romBytes, blockOffset + i * 4));
    }

    const uniqAddrs = Array.from(new Set(ptrs)).sort((a, b) => a - b);
    const startCluster = uniqAddrs[0];
    let endCluster = startCluster;
    while (endCluster < romBytes.length) {
      const b = romBytes[endCluster];
      if ((b >= 0x20 && b < 0x7f) || b === 0x00 || b === 0xff) {
        endCluster++;
      } else {
        break;
      }
    }

    const fields = {};
    const fieldMeta = {};

    TEAM_FIELDS.forEach((fieldName, slotIdx) => {
      const addr = ptrs[slotIdx];
      const parsed = readNullTerminatedLatin1(romBytes, addr);
      const currentBytes = parsed.value.length + 1;
      const nextHigher = uniqAddrs.find((u) => u > addr);
      const maxBytes = Math.max(1, (nextHigher ?? endCluster) - addr);
      const sharedWith = TEAM_FIELDS.filter((_, otherIdx) => otherIdx !== slotIdx && ptrs[otherIdx] === addr);

      fields[fieldName] = parsed.value;
      fieldMeta[fieldName] = {
        address: addr,
        currentBytes,
        maxBytes,
        sharedWith
      };
    });

    teams.push({
      index,
      label: `#${index + 1} ${fields.City} ${fields.Name1}`.trim(),
      blockOffset,
      pointers: ptrs,
      fields,
      fieldMeta
    });
  });

  return teams;
}

export function applyTeamsToRom(baseRomBytes, teams, options = { strictStringLength: true }) {
  const romCopy = new Uint8Array(baseRomBytes);
  const errors = [];
  const warnings = [];

  for (const team of teams) {
    const byAddr = new Map();
    TEAM_FIELDS.forEach((fieldName, slotIdx) => {
      const addr = team.pointers?.[slotIdx] ?? team.fieldMeta?.[fieldName]?.address;
      const maxBytes = team.fieldMeta?.[fieldName]?.maxBytes ?? 64;
      const val = String(team.fields?.[fieldName] ?? "");
      const encoded = encodeLatin1NullTerminated(val);
      if (!byAddr.has(addr)) {
        byAddr.set(addr, []);
      }
      byAddr.get(addr).push({ fieldName, val, encoded, maxBytes });
    });

    for (const [addr, items] of byAddr.entries()) {
      const chosen = items.length === 1 ? items[0] : items[0];
      if (chosen.encoded.length > chosen.maxBytes) {
        const msg = `${team.label} (${chosen.fieldName}) encoded bytes (${chosen.encoded.length}) exceed available span (${chosen.maxBytes}) at 0x${addr.toString(16)}.`;
        if (options.strictStringLength) {
          errors.push(msg);
        } else {
          warnings.push(msg);
        }
      } else {
        romCopy.set(chosen.encoded, addr);
      }
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors, warnings, rom: null, checksum: null };
  }

  const { rom: finalRom, checksum } = updateGenesisChecksum(romCopy);
  return { ok: true, errors, warnings, rom: finalRom, checksum };
}

/**
 * Parse roster sequence lists (uint16 big-endian player Sequence IDs < 470)
 * and 0x01ff (511) separators starting at 0x09b60e.
 */
export function parseRosterSequenceBlocks(
  romBytes,
  startOffset = ROSTER_SEQ_START_OFFSET,
  maxOffset = ROSTER_SEQ_MAX_OFFSET
) {
  const blocks = [];
  let cursor = startOffset;
  let currentEntries = [];
  let currentStart = null;
  let blockIndex = 0;

  const flushRun = (endOffset) => {
    if (currentEntries.length > 0) {
      blocks.push({
        id: blockIndex++,
        label: `Block #${blockIndex} (0x${currentStart.toString(16)}–0x${endOffset.toString(16)}, ${currentEntries.length} slots)`,
        startOffset: currentStart,
        endOffset,
        entries: currentEntries
      });
      currentEntries = [];
      currentStart = null;
    }
  };

  while (cursor + 1 < Math.min(maxOffset, romBytes.length)) {
    const val = readUint16BE(romBytes, cursor);
    if (val < PLAYER_COUNT) {
      if (currentStart === null) currentStart = cursor;
      currentEntries.push({ offset: cursor, value: val, isSentinel: false });
      cursor += 2;
    } else if (val === ROSTER_SEQ_SENTINEL) {
      flushRun(cursor - 2);
      cursor += 2;
    } else {
      flushRun(cursor - 2);
      break;
    }
  }

  if (currentEntries.length > 0) {
    flushRun(cursor - 2);
  }

  return blocks;
}

/**
 * Write edited roster sequence block entries back into a copy of the ROM
 * and recalculate the Sega Genesis checksum.
 */
export function applyRosterSequenceBlocksToRom(baseRomBytes, blocks) {
  const romCopy = new Uint8Array(baseRomBytes);
  const errors = [];
  const warnings = [];

  for (const block of blocks) {
    const seenInBlock = new Set();
    for (const entry of block.entries || []) {
      const val = Number(entry.value);
      if (val !== ROSTER_SEQ_SENTINEL && (Number.isNaN(val) || val < 0 || val >= PLAYER_COUNT)) {
        errors.push(`${block.label}: invalid Sequence ID ${entry.value} at 0x${entry.offset.toString(16)} (must be 0–469 or 511).`);
        continue;
      }
      if (val < PLAYER_COUNT) {
        if (seenInBlock.has(val)) {
          warnings.push(`${block.label}: duplicate Sequence ID ${val} within the same block.`);
        }
        seenInBlock.add(val);
      }
      writeUint16BE(romCopy, entry.offset, val);
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors, warnings, rom: null, checksum: null };
  }

  const { rom: finalRom, checksum } = updateGenesisChecksum(romCopy);
  return { ok: true, errors, warnings, rom: finalRom, checksum };
}
