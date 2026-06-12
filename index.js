import { readFileSync } from 'fs';
import path from 'path';
import { getCallerDirectory } from './get-directory.js';

const templateFiles = {};
export function renderFile(file) {
  const directory = file[0] === '/' ? process.cwd() : getCallerDirectory(renderFile);
  const filePath = path.join(directory, file);
  if (templateFiles[filePath]) {
    return templateFiles[filePath];
  }
  let templateFile;
  try {
    templateFile = readFileSync(filePath, 'utf8');
  } catch (e) {
    throw new Error(`Failed to read ${filePath}`);
  }
  const body = `try {
    return \`${templateFile}\`;
  } catch (e) {
    throw new Error(\`${filePath} failed. \${e}\`);
  }`;
  const fnCache = new Map();
  templateFiles[filePath] = function template(vars = {}) {
    const keys = Object.keys(vars);
    const sig = keys.join('\x00');
    if (!fnCache.has(sig)) {
      fnCache.set(sig, new Function(...keys, body));
    }
    return fnCache.get(sig)(...Object.values(vars));
  };
  return templateFiles[filePath];
}
