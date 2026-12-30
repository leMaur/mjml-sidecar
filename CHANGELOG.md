# Changelog

All notable changes to `mjml-sidecar` will be documented in this file.

## 1.2.0 - 2026-12-30

### What's Changed

* Ship the Lambda as one bundled file, `lambda/sidecar.js`, built with esbuild from `lambda/src`. The committed `lambda/node_modules` is gone, and the npm packages are development dependencies now: `npm ci --omit=dev` in `lambda` still works and installs nothing.
* Bundle patched versions of the transitive dependencies that mjml 5.4.1 holds back: `css-what` 8.1, `domutils` 4.1, `encoding-sniffer` 1.0, `parse5` 8.1 and `postcss-selector-parser` 7.2. `npm audit` reported 54 vulnerabilities (43 high, 11 moderate) for the 1.1.104 tree and reports none now. Several of these packages are ES modules only, which the Lambda runtime cannot `require()` (see 1.1.104); inside the bundle that limit does not apply.
* Add the third-party licenses of the bundled packages in `lambda/THIRD-PARTY-LICENSES.txt`.

Rendered output is unchanged. One limit is new: a `minifyCss` preset given as an npm package name cannot be loaded from the bundle. The `lite` (default) and `default` presets work.

## 1.1.104 - 2026-12-18

### What's Changed

* Restore the 1.1.102 Lambda dependency tree (`lambda/package.json`, `lambda/package-lock.json` and the committed `lambda/node_modules`).

**Do not use 1.1.103 on AWS Lambda.** Its `css-what` 8 and `encoding-sniffer` 1 overrides are ESM-only packages loaded with `require()` by CommonJS dependencies (`cheerio-select`, `cheerio`). AWS Lambda's Node.js runtimes start with `--no-experimental-require-module`, so 1.1.103 fails at init with `ERR_REQUIRE_ESM`. To reproduce Lambda's behaviour locally, run the tests with `NODE_OPTIONS=--no-experimental-require-module`.

## 1.1.103 - 2026-12-18

### What's Changed

* Pin patched versions of five transitive Lambda dependencies with npm `overrides`: `css-what` ^8.1.0, `encoding-sniffer` ^1.0.2, `glob` ^15.0.8, `minimatch` ^11.0.8 and `semver` ^7.8.6. mjml 5.4.1 is the latest release and its dependency ranges exclude the fixed versions, so `npm audit` reported 44 moderate advisories (`css-what`, `glob`, `minimatch`, `semver`) and `npm ci` warned that `whatwg-encoding` is deprecated. Both are gone.
* Regenerate `lambda/package-lock.json` and the committed `lambda/node_modules`.

Rendered output is unchanged: the snapshot tests pass on Node 22 without updates.

## 1.1.101 - 2026-10-26

### What's Changed

* Bump the Lambda's `mjml` dependency from 4.x to 5.4.1. This clears every advisory `npm audit` reported for the 4.x tree (`mj-include` directory traversal in mjml, `html-minifier` ReDoS, `lodash` prototype pollution, `brace-expansion`/`minimatch`/`picomatch`/`braces` ReDoS).
* Add `cssnano` as a direct Lambda dependency. mjml 5 minifies with `htmlnano`, which cannot resolve the `cssnano` copy mjml-core nests under its own `node_modules`, so `minify: true` silently skipped CSS minification.
* Regenerate `lambda/package-lock.json` and the committed `lambda/node_modules`.

Note: mjml 5 ignores `mj-include` by default (`ignoreIncludes: true`). `spatie/mjml-php` keeps sending `ignoreIncludes: false`, so behaviour is unchanged for that client.

## 1.1.100 - 2026-10-26

### What's Changed

* The Lambda handler awaits `mjml2html`, which is asynchronous from mjml 5 on. With mjml 4 the await is a no-op. This tag still ships mjml 4.x; use 1.1.101 for the mjml 5 tree.

## 1.1.99 - 2026-05-19

### What's Changed

* Add Laravel 13 to the `illuminate/contracts` constraint.

## 1.1.1 - 2025-07-14

### What's Changed

* Bump dependabot/fetch-metadata from 2.3.0 to 2.4.0 by @dependabot[bot] in https://github.com/spatie/mjml-sidecar/pull/14
* Support Laravel 12 by @danielboendergaard in https://github.com/spatie/mjml-sidecar/pull/16

### New Contributors

* @danielboendergaard made their first contribution in https://github.com/spatie/mjml-sidecar/pull/16

**Full Changelog**: https://github.com/spatie/mjml-sidecar/compare/1.1.0...1.1.1

## 1.1.0 - 2025-03-27

### What's Changed

* Bump aglipanci/laravel-pint-action from 2.3.0 to 2.3.1 by @dependabot in https://github.com/spatie/mjml-sidecar/pull/4
* Bump dependabot/fetch-metadata from 1.6.0 to 2.0.0 by @dependabot in https://github.com/spatie/mjml-sidecar/pull/6
* Bump aglipanci/laravel-pint-action from 2.3.1 to 2.4 by @dependabot in https://github.com/spatie/mjml-sidecar/pull/7
* Bump dependabot/fetch-metadata from 2.0.0 to 2.1.0 by @dependabot in https://github.com/spatie/mjml-sidecar/pull/8
* Bump dependabot/fetch-metadata from 2.1.0 to 2.2.0 by @dependabot in https://github.com/spatie/mjml-sidecar/pull/9
* Bump dependabot/fetch-metadata from 2.2.0 to 2.3.0 by @dependabot in https://github.com/spatie/mjml-sidecar/pull/10
* Bump aglipanci/laravel-pint-action from 2.4 to 2.5 by @dependabot in https://github.com/spatie/mjml-sidecar/pull/11
* run CI with 8.3, 8.4, L11, L12 too by @Nielsvanpach in https://github.com/spatie/mjml-sidecar/pull/13

### New Contributors

* @Nielsvanpach made their first contribution in https://github.com/spatie/mjml-sidecar/pull/13

**Full Changelog**: https://github.com/spatie/mjml-sidecar/compare/1.0.1...1.1.0

## 1.0.1 - 2023-10-27

### What's Changed

- Bump actions/checkout from 3 to 4 by @dependabot in https://github.com/spatie/mjml-sidecar/pull/2
- Bump stefanzweifel/git-auto-commit-action from 4 to 5 by @dependabot in https://github.com/spatie/mjml-sidecar/pull/3

**Full Changelog**: https://github.com/spatie/mjml-sidecar/compare/1.0.0...1.0.1

## 1.0.0 - 2023-08-25

- initial release

## 0.0.1 - 2023-08-23

- Initial release

**Full Changelog**: https://github.com/spatie/mjml-sidecar/commits/0.0.1
