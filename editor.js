
/**
 * NBA Live '96 Genesis editor core.
 * Supports original NBA Live '96 and HWC ROM layouts.
 * All ROM operations are performed locally in the browser.
 */

export const POINTER_TABLE_OFFSET = 0x09AE82;
export const PLAYER_COUNT = 470;
export const CHECKSUM_OFFSET = 0x018E;
export const CHECKSUM_START_OFFSET = 0x0200;
export const ROSTER_SEQ_START_OFFSET = 0x09B60E;
export const ROSTER_SEQ_MAX_OFFSET = 0x09BC66;
export const ROSTER_SEQ_SENTINEL = 0x01FF;
export const ROSTER_TEAM_COUNT = 29;
export const ROSTER_SLOTS_PER_TEAM = 14;
export const ROSTER1_TABLE_OFFSET = 0x09B60E;
export const ROSTER2_TABLE_OFFSET = 0x09B93A;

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

const HWC_TEAM_START = 0x09BCEC;
const HWC_TEAM_STRIDE = 0xB6;
const HWC_TEAM_MAX_COUNT = 14;

function assertRange(buf, offset, length, what="ROM data") {
  if (!Number.isInteger(offset) || !Number.isInteger(length) ||
      offset < 0 || length < 0 || offset + length > buf.length) {
    throw new Error(`${what} is outside the ROM at 0x${Number(offset).toString(16)}.`);
  }
}

function readU16(buf,o) {
  assertRange(buf,o,2);
  return (buf[o]<<8)|buf[o+1];
}

function writeU16(buf,o,v) {
  assertRange(buf,o,2);
  buf[o]=(v>>>8)&255;
  buf[o+1]=v&255;
}

function readU32(buf,o) {
  assertRange(buf,o,4);
  return ((buf[o]*0x1000000)+(buf[o+1]<<16)+(buf[o+2]<<8)+buf[o+3])>>>0;
}

function readCString(buf,o) {
  assertRange(buf,o,1,"String pointer");
  let e=o;
  while(e<buf.length && buf[e]!==0) e++;
  let s="";
  for(let i=o;i<e;i++) s+=String.fromCharCode(buf[i]);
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

function cloneBytes(bytes) {
  return new Uint8Array(bytes);
}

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
        rec[field.key]=readU16(romBytes,cursor);
        cursor+=2;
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
  const rows=[];
  let row=[],field="",quoted=false;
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

    if(text==="?:1" && usedHeaders.has(key)) {
      key=PLAYER_SCHEMA.find(f=>f.key.startsWith("?:1")&&!usedHeaders.has(f.key))?.key??null;
    }

    if(key) usedHeaders.add(key);
    return key;
  });

  if(!headers.includes("Sequence:2")) throw new Error('CSV needs a Sequence column (for example "Sequence:2" or "Seq").');

  const players=[];
  for(let r=1;r<rows.length;r++) {
    const cells=rows[r],rec={_source:"csv"};

    headers.forEach((key,c)=>{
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

    const seq=Number(rec["Sequence:2"]);
    if(!Number.isInteger(seq)||seq<0||seq>=PLAYER_COUNT) throw new Error(`Row ${r+1}: Sequence must be an integer from 0 to 469.`);
    players.push(rec);
  }

  return players;
}

function csvCell(v) {
  const s=String(v??"");
  return /[",\r\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s;
}

export function exportRosterToCsv(players) {
  const headers=PLAYER_SCHEMA.map(f=>f.key);
  return [headers.join(","),...players.map(p=>headers.map(h=>csvCell(p[h])).join(","))].join("\r\n");
}

export function exportRosterToXls(players) {
  const esc=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const headers=PLAYER_SCHEMA.map(f=>f.key);

  let xml='<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Roster"><Table><Row>';

  for(const h of headers) xml+=`<Cell><Data ss:Type="String">${esc(h)}</Data></Cell>`;
  xml+="</Row>";

  for(const p of players) {
    xml+="<Row>";
    for(const f of PLAYER_SCHEMA) {
      const v=p[f.key]??"";
      xml+=`<Cell><Data ss:Type="${f.type==="ascii"?"String":"Number"}">${esc(v)}</Data></Cell>`;
    }
    xml+="</Row>";
  }

  return xml+"</Table></Worksheet></Workbook>";
}

export function applyRosterCsvToRom(baseRomBytes,csvPlayers,options={}) {
  const opts={strictNameLength:true,requireFullRoster:true,...options};
  const errors=[],warnings=[];
  let base;

  try {
    base=parseRosterFromRom(baseRomBytes);
  } catch(e) {
    return {ok:false,errors:[e.message],warnings,rom:null,checksum:null};
  }

  if(!Array.isArray(csvPlayers)||!csvPlayers.length) return {ok:false,errors:["No roster rows were supplied."],warnings,rom:null,checksum:null};

  if(opts.requireFullRoster && csvPlayers.length!==PLAYER_COUNT) errors.push(`A complete ROM rebuild requires exactly ${PLAYER_COUNT} player rows; received ${csvPlayers.length}.`);

  const bySeq=new Map();
  for(const p of csvPlayers) {
    const seq=Number(p["Sequence:2"]);
    if(!Number.isInteger(seq)||seq<0||seq>=PLAYER_COUNT) {errors.push(`Invalid Sequence ID: ${p["Sequence:2"]}`);continue;}
    if(bySeq.has(seq)) errors.push(`Duplicate Sequence ID ${seq}.`);
    else bySeq.set(seq,p);
  }

  if(opts.requireFullRoster) {
    for(let i=0;i<PLAYER_COUNT;i++) if(!bySeq.has(i)) errors.push(`Missing player Sequence ID ${i}.`);
  }

  if(errors.length) return {ok:false,errors,warnings,rom:null,checksum:null};

  const copy=cloneBytes(baseRomBytes);

  for(const [seq,p] of bySeq) {
    const original=base[seq];
    let cursor=original._romStart;

    for(const f of PLAYER_SCHEMA) {
      if(f.type==="ascii") {
        if(f.key==="LastName:ascii") {
          let last=Object.prototype.hasOwnProperty.call(p,f.key)?p[f.key]:original[f.key];
          let first=Object.prototype.hasOwnProperty.call(p,"FirstName:ascii")?p["FirstName:ascii"]:original["FirstName:ascii"];
          let a,b;

          try {
            a=latin1Bytes(last);
            b=latin1Bytes(first);
          } catch(e) {
            errors.push(`Player ${seq}: ${e.message}`);
            break;
          }

          const used=a.length+b.length;
          if(used>original._maxNameBytes) {
            const msg=`Seq ${seq} (${first} ${last}): name needs ${used} bytes including terminators; only ${original._maxNameBytes} bytes are allocated. Shorten the name.`;
            if(opts.strictNameLength) {errors.push(msg);break;}
            else warnings.push(msg);
          }

          assertRange(copy,cursor,Math.min(used,original._maxNameBytes),`Player ${seq} name`);
          if(used<=original._maxNameBytes) {
            copy.set(a,cursor);
            copy.set(b,cursor+a.length);
          }
          cursor+=used;
        }
      } else {
        const raw=Object.prototype.hasOwnProperty.call(p,f.key)?p[f.key]:original[f.key];
        let val=Number(raw);

        if(!Number.isFinite(val)||!Number.isInteger(val)) {
          errors.push(`Seq ${seq}: ${f.key} must be an integer.`);
          break;
        }

        if(f.type==="uint_plus_100") val-=100;
        const max=f.size===1?255:65535;

        if(val<0||val>max) {
          errors.push(`Seq ${seq}: ${f.key} value ${raw} is outside its ROM range.`);
          break;
        }

        if(f.size===1) {
          assertRange(copy,cursor,1);
          copy[cursor++]=val;
        } else {
          writeU16(copy,cursor,val);
          cursor+=2;
        }
      }
    }
  }

  if(errors.length) return {ok:false,errors,warnings,rom:null,checksum:null};

  const result=updateGenesisChecksum(copy);
  return {ok:true,errors,warnings,rom:result.rom,checksum:result.checksum};
}

function printableTeamByte(b) {
  return (b>=0x20&&b<=0x7e)||b===0||b===0xff;
}

/*
 * Validate a possible team pointer block.
 * HWC uses five big-endian 32-bit pointers followed by team metadata.
 */
function isValidTeamPointerBlock(romBytes, blockOffset) {
  try {
    assertRange(romBytes,blockOffset,TEAM_BYTE_RELATIVE_OFFSET+TEAM_BYTE_COUNT);

    const pointers=Array.from(
      {length:5},
      (_,i)=>readU32(romBytes,blockOffset+i*4)
    );

    for(const ptr of pointers) {
      if(ptr<0x200 || ptr>=romBytes.length) return false;

      const parsed=readCString(romBytes,ptr);
      // Custom team records legitimately contain empty Stadium/Location strings.
      // An empty but terminated string is valid; rejecting it hides all 4 custom teams.
      if(parsed.value.length>80 || parsed.nextOffset<=ptr) return false;

      for(let i=0;i<parsed.value.length;i++) {
        const c=parsed.value.charCodeAt(i);
        if(c<0x20 || c>0x7e) return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

/*
 * Detect HWC's consecutive team layout.
 * The supplied HWC POC ROM has 14 records beginning at 0x09BCEC,
 * with a stride of 0xB6 bytes.
 *
 * If that layout is not present, validate and use the original
 * NBA Live '96 team offsets.
 */
function detectTeamBlockOffsets(romBytes) {
  const hwcOffsets=[];

  for(let i=0;i<HWC_TEAM_MAX_COUNT;i++) {
    const offset=HWC_TEAM_START+i*HWC_TEAM_STRIDE;

    if(!isValidTeamPointerBlock(romBytes,offset)) break;

    hwcOffsets.push(offset);
  }

  if(hwcOffsets.length===HWC_TEAM_MAX_COUNT) {
    return hwcOffsets;
  }

  // The original ROM has 35 records. The final four custom-team records
  // contain valid empty strings, so validation must allow empty C strings.
  const originalValid=TEAM_BLOCK_OFFSETS.every(
    offset=>isValidTeamPointerBlock(romBytes,offset)
  );

  if(originalValid) return TEAM_BLOCK_OFFSETS;

  // Also retain every valid original-format record when a hack has altered
  // only one or more team records. Do not collapse the list to Atlanta.
  const originalPartial=TEAM_BLOCK_OFFSETS.filter(
    offset=>isValidTeamPointerBlock(romBytes,offset)
  );
  if(originalPartial.length>=29) return originalPartial;

  if(hwcOffsets.length>0) {
    return hwcOffsets;
  }

  throw new Error(
    "Could not identify a supported NBA Live '96 team-data layout. " +
    "The ROM may use a different team-pointer format."
  );
}

export function parseTeamsFromRom(romBytes) {
  validateGenesisRom(romBytes);

  const teams=[];
  const blockOffsets=detectTeamBlockOffsets(romBytes);

  blockOffsets.forEach((blockOffset,index)=>{
    const pointers=Array.from(
      {length:5},
      (_,i)=>readU32(romBytes,blockOffset+i*4)
    );

    const unique=[...new Set(pointers)].sort((a,b)=>a-b);
    const start=unique[0];
    let end=start;

    while(end<romBytes.length && printableTeamByte(romBytes[end])) {
      end++;
    }

    const fields={},fieldMeta={};

    TEAM_FIELDS.forEach((name,i)=>{
      const addr=pointers[i];
      const parsed=readCString(romBytes,addr);
      const next=unique.find(x=>x>addr);
      const maxBytes=Math.max(1,(next??end)-addr);

      fields[name]=parsed.value;
      fieldMeta[name]={
        address:addr,
        currentBytes:parsed.value.length+1,
        maxBytes,
        sharedWith:TEAM_FIELDS.filter(
          (_,j)=>j!==i&&pointers[j]===addr
        )
      };
    });

    const byteStart=blockOffset+TEAM_BYTE_RELATIVE_OFFSET;

    assertRange(
      romBytes,
      byteStart,
      TEAM_BYTE_COUNT,
      `Team ${index+1} metadata bytes`
    );

    const bytes=Array.from(
      romBytes.subarray(byteStart,byteStart+TEAM_BYTE_COUNT)
    );

    teams.push({
      index,
      label:`#${index+1} ${fields.City} ${fields.Name1}`.trim(),
      blockOffset,
      pointers,
      fields,
      fieldMeta,
      bytes
    });
  });

  return teams;
}

export function applyTeamsToRom(baseRomBytes,teams,options={}) {
  const strict=options.strictStringLength!==false;
  const copy=cloneBytes(baseRomBytes),errors=[],warnings=[];

  for(const team of teams||[]) {
    const groups=new Map();

    TEAM_FIELDS.forEach((name,i)=>{
      const addr=team.pointers?.[i]??team.fieldMeta?.[name]?.address;
      const meta=team.fieldMeta?.[name];

      if(!Number.isInteger(addr)||addr<0||addr>=copy.length) {
        errors.push(`${team.label}: invalid ${name} pointer.`);
        return;
      }

      const value=String(team.fields?.[name]??"");
      if(!groups.has(addr)) groups.set(addr,[]);
      groups.get(addr).push({name,value,maxBytes:meta?.maxBytes??0});
    });

    for(const [addr,items] of groups) {
      if(new Set(items.map(x=>x.value)).size>1) {
        errors.push(`${team.label}: fields sharing pointer 0x${addr.toString(16)} have conflicting text.`);
        continue;
      }

      let bytes;
      try {
        bytes=latin1Bytes(items[0].value);
      } catch(e) {
        errors.push(`${team.label}: ${e.message}`);
        continue;
      }

      const max=Math.min(...items.map(x=>x.maxBytes||bytes.length));

      if(bytes.length>max) {
        const msg=`${team.label} ${items[0].name}: ${bytes.length} bytes required, ${max} available.`;
        if(strict) errors.push(msg);
        else warnings.push(msg);
      } else {
        copy.set(bytes,addr);
      }
    }

    if(Array.isArray(team.bytes)) {
      if(team.bytes.length!==TEAM_BYTE_COUNT) {
        errors.push(`${team.label}: expected ${TEAM_BYTE_COUNT} raw team bytes.`);
      } else {
        const start=team.blockOffset+TEAM_BYTE_RELATIVE_OFFSET;

        for(let i=0;i<TEAM_BYTE_COUNT;i++) {
          const v=Number(team.bytes[i]);
          if(!Number.isInteger(v)||v<0||v>255) {
            errors.push(`${team.label}: team byte ${i} must be 0–255.`);
          } else {
            copy[start+i]=v;
          }
        }
      }
    }
  }

  if(errors.length) return {ok:false,errors,warnings,rom:null,checksum:null};

  const result=updateGenesisChecksum(copy);
  return {ok:true,errors,warnings,rom:result.rom,checksum:result.checksum};
}

/*
 * The original editor does not discover variable-length sequence runs.
 * It reads two fixed tables: 29 teams x 14 16-bit player IDs each.
 * 0x01FF is an empty roster slot, not a separator between teams.
 */
export function parseRosterSequenceBlocks(romBytes, teams=[]) {
  const tableBytes=ROSTER_TEAM_COUNT*ROSTER_SLOTS_PER_TEAM*2;
  assertRange(romBytes,ROSTER1_TABLE_OFFSET,tableBytes,"Roster 1 table");
  assertRange(romBytes,ROSTER2_TABLE_OFFSET,tableBytes,"Roster 2 table");

  const blocks=[];
  for(let teamIndex=0;teamIndex<ROSTER_TEAM_COUNT;teamIndex++) {
    const roster1Start=ROSTER1_TABLE_OFFSET+teamIndex*ROSTER_SLOTS_PER_TEAM*2;
    const roster2Start=ROSTER2_TABLE_OFFSET+teamIndex*ROSTER_SLOTS_PER_TEAM*2;
    const readSlots=start=>Array.from({length:ROSTER_SLOTS_PER_TEAM},(_,slot)=>{
      const value=readU16(romBytes,start+slot*2);
      if(value!==ROSTER_SEQ_SENTINEL && value>=PLAYER_COUNT) {
        throw new Error(`Team roster slot at 0x${(start+slot*2).toString(16)} contains unsupported player ID 0x${value.toString(16)}.`);
      }
      return {offset:start+slot*2,value};
    });
    const team=teams[teamIndex];
    const label=team?.label || `Roster team slot ${teamIndex+1} (team data not present)`;
    blocks.push({
      id:teamIndex,
      teamIndex,
      label,
      roster1Start,
      roster2Start,
      roster1Entries:readSlots(roster1Start),
      roster2Entries:readSlots(roster2Start)
    });
  }
  return blocks;
}

export function applyRosterSequenceBlocksToRom(baseRomBytes,blocks) {
  const copy=cloneBytes(baseRomBytes),errors=[],warnings=[];
  const allowedOffset=(offset,start)=>Number.isInteger(offset) &&
    offset>=start && offset<start+ROSTER_TEAM_COUNT*ROSTER_SLOTS_PER_TEAM*2 &&
    (offset-start)%2===0;

  for(const block of blocks||[]) {
    for(const [rosterName,entries,start] of [
      ["Roster 1",block.roster1Entries,ROSTER1_TABLE_OFFSET],
      ["Roster 2",block.roster2Entries,ROSTER2_TABLE_OFFSET]
    ]) {
      const seen=new Set();
      for(const entry of entries||[]) {
        const v=Number(entry.value);
        if(!Number.isInteger(v) || !(v===ROSTER_SEQ_SENTINEL || (v>=0&&v<PLAYER_COUNT))) {
          errors.push(`${block.label} ${rosterName}: invalid player ID ${entry.value}.`);
          continue;
        }
        if(v!==ROSTER_SEQ_SENTINEL && seen.has(v)) {
          warnings.push(`${block.label} ${rosterName}: player ID ${v} appears more than once.`);
        }
        if(v!==ROSTER_SEQ_SENTINEL) seen.add(v);
        if(!allowedOffset(entry.offset,start)) {
          errors.push(`${block.label} ${rosterName}: slot offset is outside its roster table.`);
          continue;
        }
        writeU16(copy,entry.offset,v);
      }
    }
  }

  if(errors.length) return {ok:false,errors,warnings,rom:null,checksum:null};
  const result=updateGenesisChecksum(copy);
  return {ok:true,errors,warnings,rom:result.rom,checksum:result.checksum};
}
