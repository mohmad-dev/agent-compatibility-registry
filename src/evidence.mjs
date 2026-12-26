export function isHttpsUrl(value){try{return new URL(String(value)).protocol==='https:';}catch{return false;}}
export function evidenceUrls(result){const list=result?.evidence??result?.evidenceUrls??[];return Array.isArray(list)?list.filter(isHttpsUrl):[];}
export function hasEvidence(result){return evidenceUrls(result).length>0;}
export function requiresEvidence(status){return status==='pass';}
