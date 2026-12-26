const DAY=86400000;
export function ageDays(date,now=new Date()){const t=Date.parse(date);if(Number.isNaN(t))return null;return Math.floor((new Date(now).getTime()-t)/DAY);}
export function isStale(date,{now=new Date(),maxAgeDays=180}={}){const age=ageDays(date,now);return age===null||age>maxAgeDays;}
