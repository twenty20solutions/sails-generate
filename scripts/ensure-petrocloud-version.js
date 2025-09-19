#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const pkgPath = path.join(rootDir, 'package.json');
const lockPath = path.join(rootDir, 'package-lock.json');

function withPreid(version) {
  if (typeof version !== 'string' || version.length === 0) {
    return version;
  }
  if (/-petrocloud\.\d+$/.test(version)) {
    return version;
  }
  const base = version.split('-')[0];
  return `${base}-petrocloud.0`;
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n');
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const updated = withPreid(pkg.version);
if (updated !== pkg.version) {
  pkg.version = updated;
  writeJson(pkgPath, pkg);
  if (fs.existsSync(lockPath)) {
    const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    if (lock.version) {
      lock.version = withPreid(lock.version);
    }
    if (lock.packages && lock.packages['']) {
      lock.packages[''].version = withPreid(lock.packages[''].version);
    }
    writeJson(lockPath, lock);
  }
  console.log('Adjusted version to', updated);
} else {
  console.log('Version already contains petrocloud preid:', pkg.version);
}
