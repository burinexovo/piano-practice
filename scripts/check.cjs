const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
for (const file of ['piano-practice.html', 'piano-practice-en.html']) {
  const page = fs.readFileSync(file, 'utf8');
  const ids = [...page.matchAll(/\sid="([\w-]+)"/g)].map(match => match[1]);
  for (const id of ['daily', 'read-quiz', 'theme-toggle', 'global-sound', 'session', 'checklist']) {
    assert.equal(ids.filter(v => v === id).length, 1, file + ' ' + id);
  }
  const scripts = [...page.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 3);
  for (const [, attrs, body] of scripts) {
    if (attrs.includes('application/json')) {
      assert.equal(Object.keys(JSON.parse(body)).length, 30);
    } else {
      new vm.Script(body, {filename: file});
    }
  }
  assert.equal((page.match(/"\/9j\//g) || []).length, 8);
  assert.doesNotMatch(page, /__FRAMES__|{{[a-z]+}}/);
}
