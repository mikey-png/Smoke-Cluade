#!/usr/bin/env node
'use strict';

const { spawn } = require('child_process');
const path = require('path');

// Locate the electron binary installed alongside this package
let electronExe;
try {
  electronExe = require('electron');
} catch {
  // Fallback: assume electron is on PATH
  electronExe = process.platform === 'win32' ? 'electron.cmd' : 'electron';
}

const appPath = path.join(__dirname, '..');

const child = spawn(electronExe, [appPath], {
  detached: true,
  stdio: 'ignore',
});

child.unref();
process.exit(0);
