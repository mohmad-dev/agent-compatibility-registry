export function normalizeEnvironmentId(id){return String(id).trim().toLowerCase().replace(/[\s_]+/g,'-').replace(/[^a-z0-9.-]/g,'');}
export function environmentKey(env){if(!env||typeof env!=='object')throw new TypeError('environment object required');const id=normalizeEnvironmentId(env.id??'');const version=String(env.version??'').trim();return version?id+'@'+version:id;}
export function sameEnvironment(a,b){return environmentKey(a)===environmentKey(b);}
