/**
 * NBA Live '96 Genesis editor core.
 * ROM layout values are based on the supplied 2 MB ROM and original editor data.
 * All ROM operations are performed locally in the browser.
 */

export const POINTER_TABLE_OFFSET = 0x09AE82;
export const PLAYER_COUNT = 470;
export const CHECKSUM_OFFSET = 0x018E;
export const CHECKSUM_START_OFFSET = 0x0200;
export const ROSTER_SEQ_START_OFFSET = 0x09B60E;
export const ROSTER_SEQ_MAX_OFFSET = 0x09BD00;
export const ROSTER_SEQ_SENTINEL = 0x01FF;

const schemaRows = [
  ["JerseyNumber:1",1,"uint"],["Position:1",1,"uint"],["Height:1",1,"uint"],
  ["Weight:1:+100",1,"uint_plus_100"],["School:1",1,"uint"],["SkinTone:1",1,"uint"],
  ["?:1",1,"uint"],["?:1.1",1,"uint"],["Sequence:2",2,"uint"],["?:1.2",1,"uint"],
  ["FieldGoal:1",1,"uint"],["ThreePoint:1",1,"uint"],["FreeThrow:1",1,"uint"],
  ["Dunk:1",1,"uint"],["Steal:1",1,"uint"],["Block:1",1,"uint"],
  ["OffRebound:1",1,"uint"],["DefRebound:1",1,"uint"],["BallControl:1",1,"uint"],
  ["DefAware:1",1,"uint"],["Speed:1",1,"uint"],["Agility:1",1,"uint"],["Jump:1",1,"uint"],
  ["Dribble:1",1,"uint"],["OffAware:1",1,"uint"],["?:1.3",1,"uint"],["?:1.4",1,"uint"],
  ["Overall:1",1,"uint"],["?:1.5",1,"uint"],["?:1.6",1,"uint"],["?:1.7",1,"uint"],
  ["?:1.8",1,"uint"],["?:1.9",1,"uint"],["?:1.10",1,"uint"],["?:1.11",1,"uint"],
  ["?:1.12",1,"uint"],["?:1.13",1,"uint"],["Games:1",1,"uint"],["Starts:1",1,"uint"],
  ["Minutes:2",2,"uint"],["FieldGoals:2",2,"uint"],["FieldGoalAttempts:2",2,"uint"],
  ["ThreePointers:2",2,"uint"],["ThreePointAttempts:2",2,"uint"],["FreeThrows:2",2,"uint"],
  ["reeThrowAttempts:2",2,"uint"],["OffRebounds:2",2,"uint"],["DefRebounds:2",2,"uint"],
  ["Assists:2",2,"uint"],["Steals:2",2,"uint"],["TurnOvers:2",2,"uint"],["Blocks:2",2,"uint"],
  ["Points:2",2,"uint"],["?:1.14",1,"uint"],["?:1.15",1,"uint"],["Fouls:2",2,"uint"],
  ["?:1.16",1,"uint"],["?:1.17",1,"uint"],["?:1.18",1,"uint"],["?:1.19",1,"uint"],
  ["?:1.20",1,"uint"],["?:1.21",1,"uint"],["?:1.22",1,"uint"],["?:1.23",1,"uint"],
  ["?:1.24",1,"uint"],["?:1.25",1,"uint"],["?:1.26",1,"uint"],["?:1.27",1,"uint"],
  ["?:1.28",1,"uint"],["?:1.29",1,"uint"],["?:1.30",1,"uint"],["?:1.31",1,"uint"],
  ["?:1.32",1,"uint"],["?:1.33",1,"uint"],["?:1.34",1,"uint"],["?:1.35",1,"uint"],
  ["?:1.36",1,"uint"],["?:1.37",1,"uint"],["?:1.38",1,"uint"],["?:1.39",1,"uint"],
  ["?:1.40",1,"uint"],["?:1.41",1,"uint"],["?:1.42",1,"uint"],["?:1.43",1,"uint"],
  ["LastName:ascii",null,"ascii"],["FirstName:ascii",null,"ascii"]
];

export const PLAYER_SCHEMA = schemaRows.map(([key,size,type]) => ({
  key, name:key.split(":")[0], size, type
}));
export const TEAM_BLOCK_OFFSETS = [
  0x09BCEC,0x09BD2C,0x09BD6C,0x09BDCA,0x09BE0A,0x09BE52,0x09BEA6,
  0x09BF02,0x09BF4A,0x09BFAC,0x09BFEE,0x09C034,0x09C09C,0x09C0E0,
  0x09C12A,0x09C182,0x09C1CE,0x09C22E,0x09C276,0x09C2C8,0x09C312,
  0x09C350,0x09C39A,0x09C3E0,0x09C436,0x09C47C,0x09C4BE,0x09C504,
  0x09C54C,0x09C590,0x09C5E2,0x09C62E,0x09C666,0x09C69E,0x09C6D6
];
export const TEAM_FIELDS = ["Name1","City","Stadium","Location","Name2"];
export const TEAM_BYTE_COUNT = 11;
export const TEAM_BYTE_RELATIVE_OFFSET = 26;

function assertRange(buf, offset, length, what="ROM data") {
  if (!Number.isInteger(offset) || !Number.isInteger(length) ||
      offset < 0 || length < 0 || offset + length > buf.length) {
    throw new Error(`${what} is outside the ROM at 0x${Number(offset).toString(16)}.`);
  }
}
function readU16(buf,o) { assertRange(buf,o,2); return (buf[o]<<8)|buf[o+1]; }
function writeU16(buf,o,v) { assertRange(buf,o,2); buf[o]=(v>>>8)&255; buf[o+1]=v&255; }
function readU32(buf,o) { assertRange(buf,o,4); return ((buf[o]*0x1000000)+(buf[o+1]<<16)+(buf[o+2]<<8)+buf[o+3])>>>0; }
function readCString(buf,o) {
  assertRange(buf,o,1,"String pointer");
  let e=o; while(e<buf.length && buf[e]!==0) e++;
  let s=""; for(let i=o;i<e;i++) s+=String.fromCharCode(buf[i]);
  return {value:s,nextOffset:e<buf.length?e+1:e};
}
function latin1Bytes(value) {
  const s=String(value??"");
  const out=new Uint8Array(s.length+1);
  for(let i=0;i<s.length;i++) {
    const code=s.charCodeAt(i);
    if(code>255) throw new Error(`"${s[i]}" cannot be stored in this ROM's single-byte text encoding.`);
    out[i]=code;
  }
  out[s.length]=0;
  return out;
}
function cloneBytes(bytes) { return new Uint8Array(bytes); }

export function validateGenesisRom(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new Error("Please load a binary ROM file.");
  if (bytes.length < 0x100000) throw new Error(`ROM is only ${bytes.length.toLocaleString()} bytes; this editor expects a full NBA Live '96 Genesis ROM.`);
  assertRange(bytes,0x100,4,"Genesis header");
  const header=String.fromCharCode(...bytes.subarray(0x100,0x104));
  if(header!=="SEGA") throw new Error('The file does not contain the expected "SEGA" Genesis header at 0x100.');
  assertRange(bytes,POINTER_TABLE_OFFSET,PLAYER_COUNT*4,"Player pointer table");
  return {size:bytes.length,header};
}

export function calculateGenesisChecksum(romBytes) {
  let sum=0;
  const limit=romBytes.length-(romBytes.length%2);
  for(let i=CHECKSUM_START_OFFSET;i<limit;i+=2) sum=(sum+readU16(romBytes,i))&0xFFFF;
  return sum;
}
export function updateGenesisChecksum(romBytes) {
  const copy=cloneBytes(romBytes);
  const checksum=calculateGenesisChecksum(copy);
  writeU16(copy,CHECKSUM_OFFSET,checksum);
  return {rom:copy,checksum};
}

const FIXED_PLAYER_BYTES=PLAYER_SCHEMA.filter(f=>f.type!=="ascii").reduce((n,f)=>n+f.size,0);
export function parseRosterFromRom(romBytes) {
  validateGenesisRom(romBytes);
  if(FIXED_PLAYER_BYTES!==100) throw new Error(`Internal schema error: expected 100 fixed player bytes, got ${FIXED_PLAYER_BYTES}.`);
  const ptrs=[];
  for(let i=0;i<PLAYER_COUNT;i++) {
    const ptr=readU32(romBytes,POINTER_TABLE_OFFSET+i*4);
    if(ptr<0x200 || ptr>=romBytes.length) throw new Error(`Player ${i} has invalid ROM pointer 0x${ptr.toString(16)}.`);
    if(i && ptr<=ptrs[i-1]) throw new Error(`Player pointer table is not strictly increasing at player ${i}.`);
    ptrs.push(ptr);
  }
  const players=[];
  for(let seq=0;seq<PLAYER_COUNT;seq++) {
    let cursor=ptrs[seq];
    const rec={_romStart:cursor,_romEnd:null,_maxNameBytes:null,_source:"rom"};
    for(const field of PLAYER_SCHEMA) {
      if(field.type==="ascii") {
        if(field.key==="LastName:ascii") rec._nameStart=cursor;
        const parsed=readCString(romBytes,cursor);
        rec[field.key]=parsed.value;
        cursor=parsed.nextOffset;
      } else if(field.size===1) {
        assertRange(romBytes,cursor,1,`Player ${seq} field ${field.key}`);
        const raw=romBytes[cursor++];
        rec[field.key]=field.type==="uint_plus_100"?raw+100:raw;
      } else {
        rec[field.key]=readU16(romBytes,cursor); cursor+=2;
      }
    }
    rec._romEnd=cursor;
    const next=seq<PLAYER_COUNT-1?ptrs[seq+1]:cursor;
    rec._maxNameBytes=Math.max(0,next-rec._nameStart);
    if(cursor>next) throw new Error(`Player ${seq} record overlaps the next player record.`);
    players.push(rec);
  }
  return players;
}

function csvParse(text) {
  const rows=[]; let row=[],field="",quoted=false;
  text=String(text??"").replace(/^\uFEFF/,"");
  for(let i=0;i<text.length;i++) {
    const ch=text[i];
    if(quoted) {
      if(ch==='"' && text[i+1]==='"') {field+='"';i++;}
      else if(ch==='"') quoted=false;
      else field+=ch;
    } else if(ch==='"') quoted=true;
    else if(ch===",") {row.push(field);field="";}
    else if(ch==="\n") {row.push(field.replace(/\r$/,""));rows.push(row);row=[];field="";}
    else field+=ch;
  }
  if(quoted) throw new Error("CSV contains an unterminated quoted field.");
  if(field.length||row.length) {row.push(field.replace(/\r$/,""));rows.push(row);}
  return rows.filter(r=>r.some(c=>String(c).trim()!==""));
}
const HEADER_ALIASES = new Map([
  ["lastname","LastName:ascii"],["last name","LastName:ascii"],["last_name","LastName:ascii"],
  ["firstname","FirstName:ascii"],["first name","FirstName:ascii"],["first_name","FirstName:ascii"],
  ["sequence","Sequence:2"],["seq","Sequence:2"],["playerid","Sequence:2"],
  ["jersey","JerseyNumber:1"],["number","JerseyNumber:1"],["jersey number","JerseyNumber:1"],
  ["overall","Overall:1"],["ova","Overall:1"],["position","Position:1"],
  ["height","Height:1"],["weight","Weight:1"],["freethrowattempts","reeThrowAttempts:2"],["free throw attempts","reeThrowAttempts:2"]
]);
function canonicalHeader(h) {
  const s=String(h??"").trim();
  const exact=PLAYER_SCHEMA.find(f=>f.key.toLowerCase()===s.toLowerCase());
  if(exact) return exact.key;
  return HEADER_ALIASES.get(s.toLowerCase())||null;
}
export function parseRosterFromCsv(csvText) {
  const rows=csvParse(csvText);
  if(rows.length<2) throw new Error("CSV must contain a header and at least one player row.");
  const usedHeaders=new Set();
  const headers=rows[0].map(raw=>{
    const text=String(raw??"").trim();
    let key=canonicalHeader(text);
    // The legacy DejFatman CSV repeats "?:1" for every unmapped byte.
    // Assign those duplicate labels to the remaining unknown schema fields in order.
    if(text==="?:1" && usedHeaders.has(key)) {
      key=PLAYER_SCHEMA.find(f=>f.key.startsWith("?:1")&&!usedHeaders.has(f.key))?.key??null;
    }
    if(key) usedHeaders.add(key);
    return key;
  });
  if(!headers.includes("Sequence:2")) throw new Error('CSV needs a Sequence column (for example "Sequence:2" or "Seq").');
  const players=[];
  for(let r=1;r<rows.length;r++) {
    const cells=rows[r], rec={_source:"csv"};
    headers.forEach((key,c) => {
      if(!key) return;
      const raw=cells[c]??"";
      const f=PLAYER_SCHEMA.find(x=>x.key===key);
      if(f?.type==="ascii") rec[key]=raw;
      else if(raw.trim()==="") rec[key]=0;
      else {
        const n=Number(raw.trim());
        if(!Number.isFinite(n)||!Number.isInteger(n)) throw new Error(`Row ${r+1}: "${raw}" is not a valid integer for ${key}.`);
        rec[key]=n;
      }
    });
    for(const f of PLAYER_SCHEMA) if(!(f.key in rec)) rec[f.key]=f.type==="ascii"?"":0;
    players.push(rec);
  }
  return players;
}

function csvEscape(v) {
  const s=String(v??"");
  return /[",\r\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s;
}
export function exportRosterToCsv(players) {
  const header=PLAYER_SCHEMA.map(f=>f.key);
  return [header.join(","),...players.map(p=>header.map(k=>csvEscape(p[k])).join(","))].join("\r\n");
}
export function exportRosterToXls(players) {
  const header=PLAYER_SCHEMA.map(f=>f.key);
  const rows=[header,...players.map(p=>header.map(k=>p[k]??""))];
  const xml=rows.map(r=>`<Row>${r.map(v=>`<Cell><Data ss:Type="${typeof v==="number"?"Number":"String"}">${String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</Data></Cell>`).join("")}</Row>`).join("");
  return `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Roster"><Table>${xml}</Table></Worksheet></Workbook>`;
}

function readTeamString(rom,ptr) {
  if(ptr===0 || ptr>=rom.length) return "";
  return readCString(rom,ptr).value;
}
export function parseTeamsFromRom(romBytes) {
  validateGenesisRom(romBytes);
  const teams=TEAM_BLOCK_OFFSETS.map((blockOffset,index)=>{
    assertRange(romBytes,blockOffset,37,`Team block ${index}`);
    const ptrs=[];
    for(let i=0;i<5;i++) ptrs.push(readU32(romBytes,blockOffset+i*4));
    const fields={};
    TEAM_FIELDS.forEach((k,i)=>fields[k]=readTeamString(romBytes,ptrs[i]));
    const bytes=Array.from(romBytes.subarray(blockOffset+TEAM_BYTE_RELATIVE_OFFSET,blockOffset+TEAM_BYTE_RELATIVE_OFFSET+TEAM_BYTE_COUNT));
    return {index,blockOffset,ptrs,fields,bytes,label:`#${index+1} ${fields.City} ${fields.Name1}`.trim()};
  });
  return teams;
}
export function applyTeamsToRom(romBytes,teams,{strictStringLength=true}={}) {
  const out=cloneBytes(romBytes),errors=[];
  if(teams.length!==TEAM_BLOCK_OFFSETS.length) errors.push(`Expected ${TEAM_BLOCK_OFFSETS.length} team records; received ${teams.length}.`);
  for(const team of teams) {
    for(let i=0;i<TEAM_FIELDS.length;i++) {
      const key=TEAM_FIELDS[i],ptr=team.ptrs[i],old=readCString(romBytes,ptr).value;
      const bytes=latin1Bytes(team.fields[key]??"");
      const capacity=old.length+1;
      if(strictStringLength && bytes.length>capacity) {errors.push(`${team.label}: ${key} needs ${bytes.length} bytes; allocation is ${capacity}.`);continue;}
      if(bytes.length<=capacity) {
        out.fill(0,ptr,ptr+capacity);out.set(bytes,ptr);
      }
    }
    if(team.bytes.length!==TEAM_BYTE_COUNT) {errors.push(`${team.label}: expected ${TEAM_BYTE_COUNT} raw bytes.`);continue;}
    team.bytes.forEach((v,i)=>{
      if(!Number.isInteger(v)||v<0||v>255) errors.push(`${team.label}: raw byte ${i} is invalid.`);
      else out[team.blockOffset+TEAM_BYTE_RELATIVE_OFFSET+i]=v;
    });
  }
  if(errors.length) return {ok:false,errors};
  const result=updateGenesisChecksum(out);
  return {ok:true,rom:result.rom,checksum:result.checksum,errors:[]};
}

export function parseRosterSequenceBlocks(romBytes) {
  validateGenesisRom(romBytes);
  const blocks=[];let entries=[],start=ROSTER_SEQ_START_OFFSET;
  for(let o=ROSTER_SEQ_START_OFFSET;o+1<ROSTER_SEQ_MAX_OFFSET;o+=2) {
    const value=readU16(romBytes,o);
    if(value===ROSTER_SEQ_SENTINEL) {
      if(entries.length) blocks.push({index:blocks.length,startOffset:start,endOffset:o,entries,label:`Sequence run ${blocks.length+1} (${entries.length} slots)`});
      entries=[];start=o+2;
    } else {
      if(value>=PLAYER_COUNT) throw new Error(`Invalid roster sequence value ${value} at 0x${o.toString(16)}.`);
      entries.push({offset:o,value});
    }
  }
  if(entries.length) blocks.push({index:blocks.length,startOffset:start,endOffset:ROSTER_SEQ_MAX_OFFSET,entries,label:`Sequence run ${blocks.length+1} (${entries.length} slots)`});
  return blocks;
}
export function applyRosterSequenceBlocksToRom(romBytes,blocks) {
  const out=cloneBytes(romBytes),errors=[];
  for(const block of blocks) {
    for(const entry of block.entries) {
      if(!Number.isInteger(entry.value)||entry.value<0||entry.value>=PLAYER_COUNT) errors.push(`${block.label}: invalid player ID ${entry.value}.`);
      else writeU16(out,entry.offset,entry.value);
    }
  }
  if(errors.length) return {ok:false,errors};
  const result=updateGenesisChecksum(out);
  return {ok:true,rom:result.rom,checksum:result.checksum,errors:[]};
}

export function applyRosterCsvToRom(romBytes,players,{strictNameLength=true,requireFullRoster=true}={}) {
  const errors=[];
  if(requireFullRoster && players.length!==PLAYER_COUNT) errors.push(`Expected ${PLAYER_COUNT} players; received ${players.length}.`);
  const bySeq=new Map();
  for(const p of players) {
    const seq=Number(p["Sequence:2"]);
    if(!Number.isInteger(seq)||seq<0||seq>=PLAYER_COUNT) errors.push(`Invalid Sequence ID "${p["Sequence:2"]}".`);
    else if(bySeq.has(seq)) errors.push(`Duplicate Sequence ID ${seq}.`);
    else bySeq.set(seq,p);
  }
  if(requireFullRoster) for(let i=0;i<PLAYER_COUNT;i++) if(!bySeq.has(i)) errors.push(`Missing Sequence ID ${i}.`);
  if(errors.length) return {ok:false,errors};

  const out=cloneBytes(romBytes);
  const original=parseRosterFromRom(romBytes);
  for(let seq=0;seq<PLAYER_COUNT;seq++) {
    const p=bySeq.get(seq);
    if(!p) continue;
    const base=original[seq];
    let cursor=base._romStart;
    for(const field of PLAYER_SCHEMA) {
      if(field.type==="ascii") {
        const bytes=latin1Bytes(p[field.key]??"");
        const old=field.key==="LastName:ascii"?base._nameStart:cursor;
        const next=field.key==="LastName:ascii"?base._nameStart+base._maxNameBytes:base._romEnd;
        const capacity=next-old;
        if(strictNameLength && bytes.length>capacity) {
          errors.push(`Sequence ${seq} ${field.key}: needs ${bytes.length} bytes; allocation is ${capacity}.`);
          continue;
        }
        if(bytes.length<=capacity) {out.fill(0,old,old+capacity);out.set(bytes,old);}
        cursor=old+bytes.length;
      } else if(field.size===1) {
        const value=Number(p[field.key]??0),raw=field.type==="uint_plus_100"?value-100:value;
        if(!Number.isInteger(raw)||raw<0||raw>255) errors.push(`Sequence ${seq} ${field.key} must encode as a byte from 0 to 255.`);
        else out[cursor++]=raw;
      } else {
        const value=Number(p[field.key]??0);
        if(!Number.isInteger(value)||value<0||value>65535) errors.push(`Sequence ${seq} ${field.key} must be a 16-bit unsigned integer.`);
        else {writeU16(out,cursor,value);cursor+=2;}
      }
    }
  }
  if(errors.length) return {ok:false,errors};
  const result=updateGenesisChecksum(out);
  return {ok:true,rom:result.rom,checksum:result.checksum,errors:[]};
}
