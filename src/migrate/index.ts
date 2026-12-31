#!/usr/bin/env node
import { run } from './run';

const { exitCode, output } = run({
  args: process.argv.slice(2),
  cwd: process.cwd(),
});

process.stdout.write(output);
process.exitCode = exitCode;
