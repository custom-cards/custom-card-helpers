const { existsSync } = require("fs");
const path = require("path");
const { transform } = require("esbuild");
const pkg = require("./package.json");

const externalPackages = [
  ...Object.keys(pkg.dependencies || {}),
  ...Object.keys(pkg.peerDependencies || {}),
];

const isExternal = (id) =>
  externalPackages.some(
    (packageName) => id === packageName || id.startsWith(`${packageName}/`)
  );

const globals = {
  "@formatjs/intl-utils": "intlUtils",
  "home-assistant-js-websocket": "homeAssistantJsWebsocket",
  "intl-messageformat": "intlMessageformat",
  lit: "lit",
  "lit/directive.js": "litDirective",
  superstruct: "superstruct",
};

// Minimal esbuild plugin: resolves extensionless TypeScript imports and
// transpiles .ts modules. Used instead of rollup-plugin-esbuild, which does
// not declare support for rollup 5.
const esbuild = ({ target = "es6" } = {}) => ({
  name: "inline-esbuild",
  resolveId(source, importer) {
    if (!importer || !source.startsWith(".")) return null;
    const base = path.resolve(path.dirname(importer), source);
    const candidates = [`${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")];
    return candidates.find((candidate) => existsSync(candidate)) || null;
  },
  async transform(code, id) {
    if (!/\.tsx?$/.test(id)) return null;
    const result = await transform(code, {
      loader: "ts",
      target,
      sourcemap: true,
      sourcefile: id,
    });
    return { code: result.code, map: result.map };
  },
});

module.exports = {
  input: "src/index.ts",
  external: isExternal,
  plugins: [esbuild({ target: "es6" })],
  output: [
    { file: "dist/index.js", format: "cjs", sourcemap: true, exports: "named" },
    { file: "dist/index.m.js", format: "es", sourcemap: true },
    {
      file: "dist/index.umd.js",
      format: "umd",
      name: "customCardHelpers",
      sourcemap: true,
      globals,
      exports: "named",
    },
  ],
};
