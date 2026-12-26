const RE=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?$/;
export function parseSemver(v){const m=RE.exec(String(v).trim());if(!m)return null;return{major:+m[1],minor:+m[2],patch:+m[3],prerelease:m[4]??null};}
export function isExactSemver(v){return parseSemver(v)!==null;}
export function compareSemver(a,b){const x=parseSemver(a),y=parseSemver(b);if(!x||!y)throw new TypeError('expected exact semver versions');for(const k of['major','minor','patch'])if(x[k]!==y[k])return x[k]-y[k];if(x.prerelease===y.prerelease)return 0;if(x.prerelease===null)return 1;if(y.prerelease===null)return -1;return x.prerelease<y.prerelease?-1:1;}
