export const STATUSES=['pass','partial','fail','untested'];
const RANK={fail:0,untested:1,partial:2,pass:3};
export function isStatus(s){return STATUSES.includes(s);}
export function statusRank(s){if(!isStatus(s))throw new TypeError('unknown status: '+s);return RANK[s];}
export function isPassing(s){return s==='pass';}
export function statusLabel(s){return{pass:'Pass',partial:'Partial',fail:'Fail',untested:'Untested'}[s]??'Unknown';}
