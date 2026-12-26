import{STATUSES}from'./status.mjs';
export function summarize(results){const counts=Object.fromEntries(STATUSES.map(s=>[s,0]));let unknown=0;for(const r of results){if(r.status in counts)counts[r.status]++;else unknown++;}return{total:results.length,...counts,unknown};}
export function passRate(results){const s=summarize(results);const tested=s.pass+s.partial+s.fail;return tested===0?null:s.pass/tested;}
