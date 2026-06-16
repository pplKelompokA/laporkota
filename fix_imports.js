const fs = require('fs');
const path = require('path');

function run(dir, depth) {
  fs.readdirSync(dir).forEach(f => {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) run(p, depth + 1);
    else if (p.endsWith('.js') || p.endsWith('.jsx')) {
      let c = fs.readFileSync(p, 'utf8');
      if (depth === 2) {
        c = c.replace(/from\s+['"]\.\.\/(services|hooks|utils|context|styles|assets)\/([^'"]+)['"]/g, 'from \'../../$1/$2\'');
        fs.writeFileSync(p, c);
      }
    }
  });
}

run(path.join(__dirname, 'client', 'src', 'pages'), 1);
run(path.join(__dirname, 'client', 'src', 'components'), 1);
console.log('Fixed additional imports!');
