# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm test          # run all tests with tap
```

To run a single test file directly:

```bash
node test/your-test.js
```

## Architecture

This is a small ESM-only npm package (`"type": "module"`) that exposes a single export: `renderFile` from `index.js`.

**Core flow:**

1. `renderFile(file)` resolves the file path — relative paths are resolved against the **caller's** directory (not CWD), absolute paths against `process.cwd()`.
2. The file contents are read synchronously and cached in a module-level `templateFiles` object keyed by absolute path, so each template file is only read from disk once.
3. The cached entry is a function that accepts a `vars` object. It uses `new Function()` to execute the template string with the variable names injected as parameters — this is what allows plain `.html` (or any text) files to contain `${expression}` syntax as if they were JS template literals.

**Caller-directory detection (`get-directory.js`):**

Relative path resolution walks the V8 call stack via `Error.prepareStackTrace` to find the frame immediately after `renderFile`, then extracts its file URL and strips the filename to get the directory. This is intentional: it makes `renderFile('./template.html')` resolve relative to the file that called it, not to wherever the process was started.

The two regex exports (`fileNamePattern`, `protocollPattern`) strip the filename and the `file://` protocol prefix from the stack frame URL respectively.

**Security note:** `new Function()` executes arbitrary JS. Template files have full access to the JS runtime — this is by design, enabling expressions like `${items.map(...).join('')}`, but means template files must be trusted.
