const PART=/^[a-z0-9][a-z0-9-]*$/;
export function parseExtensionId(id){const parts=String(id).trim().toLowerCase().split('/');if(parts.length!==2||!parts.every(p=>PART.test(p)))return null;return{owner:parts[0],name:parts[1]};}
export function isValidExtensionId(id){return parseExtensionId(id)!==null;}
export function extensionFileName(id){const p=parseExtensionId(id);if(!p)throw new TypeError('invalid extension id: '+id);return p.owner+'-'+p.name+'.json';}
