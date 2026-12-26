function time(r){const t=Date.parse(r?.testedAt??r?.date??'');return Number.isNaN(t)?-Infinity:t;}
export function pickLatest(results){if(!Array.isArray(results)||results.length===0)return null;return results.reduce((best,r)=>time(r)>=time(best)?r:best);}
export function groupByExtension(results){const map=new Map();for(const r of results){const list=map.get(r.extensionId)??[];list.push(r);map.set(r.extensionId,list);}return map;}
