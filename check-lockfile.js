// Check that fixed packages are at safe versions in the lock file
const pkg = require('./package-lock.json');

const checks = [
  // shell-quote: critical vulnerability fixed, was <=1.8.4, safe >=1.9.0
  { name: 'shell-quote', min: '1.9.0', current: pkg.dependencies['shell-quote']?.version },
  // axios: high vulnerability fixed, was 1.0.0 - 1.21.1, safe >=1.22.1
  { name: 'axios', min: '1.22.1', current: pkg.dependencies['axios']?.version },
  // source-map-js: high vulnerability fixed, was 1.0.0 - 1.2.1, safe >=1.3.0
  { name: 'source-map-js', min: '1.3.0', current: pkg.dependencies['source-map-js']?.version },
  // tmp: high vulnerability fixed, was <=0.2.5, safe >=0.2.7
  { name: 'tmp', min: '0.2.7', current: pkg.dependencies['tmp']?.version },
];

let pass = true;
for (const check of checks) {
  if (!check.current) {
    console.error(`FAIL: ${check.name} not found in lock file`);
    pass = false;
  } else if (check.current >= check.min) {
    console.log(`PASS: ${check.name} @ ${check.current} >= ${check.min}`);
  } else {
    console.error(`FAIL: ${check.name} @ ${check.current} < ${check.min} (vulnerable version)`);
    pass = false;
  }
}

// Simple semver comparison for x.y.z format
function semverGte(a, b) {
  const pa = a.split('.').map(x => parseInt(x, 10) || 0);
  const pb = b.split('.').map(x => parseInt(x, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if (pa[i] > pb[i]) return true;
    if (pa[i] < pb[i]) return false;
  }
  return true;
}

for (const check of checks) {
  if (!check.current) continue;
  if (!semverGte(check.current, check.min)) {
    pass = false;
  }
}

process.exit(pass ? 0 : 1);
