const ICON={pass:'✅',partial:'🟡',fail:'❌',untested:'⬜'};
export function matrixCell(result){if(!result)return ICON.untested+' untested';const icon=ICON[result.status]??'❔';return icon+' '+result.status;}
export function escapeCell(text){return String(text).replace(/\|/g,'\\|').replace(/\n/g,' ');}
