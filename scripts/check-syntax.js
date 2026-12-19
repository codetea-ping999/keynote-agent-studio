#!/usr/bin/env node
// `node --check src/*.js` relies on shell glob expansion, which cmd.exe
// (npm's default Windows script shell) does not perform.
import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

for (const file of readdirSync('src').filter((f) => f.endsWith('.js'))) {
  execFileSync(process.execPath, ['--check', `src/${file}`], { stdio: 'inherit' });
}
