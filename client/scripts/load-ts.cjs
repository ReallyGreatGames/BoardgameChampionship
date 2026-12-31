/* global __dirname */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');

function loadTs(relativePath, mocks = {}) {
  const source = fs.readFileSync(path.join(root, relativePath), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const loaded = { exports: {} };
  new Function('require', 'module', 'exports', outputText)(
    (name) => {
      if (name in mocks) {
        return mocks[name];
      }
      return name.startsWith('@/') ? loadTs(`${name.slice(2)}.ts`, mocks) : require(name);
    },
    loaded,
    loaded.exports,
  );
  return loaded.exports;
}

module.exports = { loadTs };
