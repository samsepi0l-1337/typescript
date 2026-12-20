const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const ts = require("typescript");

test("the project includes sources but not root-level scratch files", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "typescript-build-"));
  try {
    fs.copyFileSync(path.join(__dirname, "../tsconfig.json"), path.join(dir, "tsconfig.json"));
    fs.mkdirSync(path.join(dir, "src"));
    const source = path.join(dir, "src/index.ts");
    fs.writeFileSync(source, "export const value: number = 1;");
    fs.writeFileSync(path.join(dir, "scratch.ts"), "export const unrelated = true;");

    const project = ts.getParsedCommandLineOfConfigFile(
      path.join(dir, "tsconfig.json"), {}, {
        ...ts.sys,
        onUnRecoverableConfigFileDiagnostic: (diagnostic) => assert.fail(String(diagnostic.messageText)),
      },
    );
    assert.deepEqual(project.errors, []);
    assert.deepEqual(project.fileNames.map((name) => path.normalize(name)), [source]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
