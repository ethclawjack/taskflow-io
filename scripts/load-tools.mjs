// Load tools from ziggie.config.js into ziggie.db
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Database from 'better-sqlite3';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const config = require(join(root, 'ziggie.config.js'));
const db = new Database(join(root, 'ziggie.db'));

// Wipe auto-discovered tools, load from config
db.exec('DELETE FROM tools');

const insert = db.prepare(`
  INSERT OR REPLACE INTO tools 
    (id, name, description, method, path, params, approved, confirm_required, rate_limit, call_count, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
`);

const now = Date.now();
let count = 0;

for (const tool of config.tools) {
  insert.run(
    tool.id,
    tool.name,
    tool.description,
    tool.method,
    tool.path,
    JSON.stringify(tool.params || []),
    tool.approved ? 1 : 0,
    tool.confirmRequired ? 1 : 0,
    tool.rateLimit || 30,
    now
  );
  count++;
  console.log(`  ✓ ${tool.method.padEnd(6)} ${tool.path.padEnd(30)} [${tool.approved ? 'approved' : 'pending'}] ${tool.name}`);
}

console.log(`\nLoaded ${count} tools from ziggie.config.js into ziggie.db`);
db.close();
