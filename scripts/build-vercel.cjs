const fs = require('node:fs');
const path = require('node:path');

const output = path.join(process.cwd(), 'public');
fs.mkdirSync(output, { recursive: true });
for (const file of ['index.html', 'customer-service.html']) {
  fs.copyFileSync(file, path.join(output, file));
}
fs.cpSync('assets', path.join(output, 'assets'), { recursive: true });
