import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = dirname(fileURLToPath(import.meta.url));

/**
 * Point htmlnano's import-by-name calls at the modules in the bundle. A changed htmlnano must
 * stop the build: without these modules it skips the CSS minification and reports nothing.
 */
const bundleOptionalModules = {
    name: 'bundle-optional-modules',
    setup(build) {
        const calls = {
            'index.js': ['import(dependency)', 'import(`./_modules/${moduleName}.mjs`)'],
            'helpers.js': ['import(moduleName)'],
        };
        const loader = JSON.stringify(join(root, 'src/optional-modules.cjs'));
        const replaced = new Set();

        build.onLoad({filter: /[\\/]htmlnano[\\/]dist[\\/](index|helpers)\.m?js$/}, ({path}) => {
            const file = basename(path);
            let contents = readFileSync(path, 'utf8');

            for (const call of calls[file] ?? [undefined]) {
                if (contents.split(call).length !== 2) {
                    throw new Error(`Expected exactly one "${call}" in ${path}`);
                }

                contents = contents.replace(call, () => call.replace('import', 'optionalModules.load'));
            }

            replaced.add(file);

            return {contents: `const optionalModules = require(${loader});\n${contents}`};
        });

        build.onEnd(({errors}) => {
            if (errors.length === 0 && replaced.size !== Object.keys(calls).length) {
                throw new Error('htmlnano was bundled without its optional modules');
            }
        });
    },
};

const restoreDomutilsExports = {
    name: 'restore-domutils-exports',
    setup(build) {
        const path = join(root, 'src/domutils.mjs');

        build.onResolve({filter: /^domutils$/}, ({importer}) => importer === path ? undefined : {path});
    },
};

const {metafile, warnings} = await build({
    absWorkingDir: root,
    entryPoints: ['src/sidecar.mjs'],
    outfile: 'sidecar.js',
    bundle: true,
    platform: 'node',
    target: 'node22',
    format: 'cjs',
    legalComments: 'none',
    // Only used by cosmiconfig to read a TypeScript config file.
    external: ['typescript'],
    metafile: true,
    logLevel: 'info',
    plugins: [bundleOptionalModules, restoreDomutilsExports],
});

// import.meta is empty in a CommonJS bundle, so code that finds its own files with it would fail.
if (warnings.length > 0 || readFileSync(join(root, 'sidecar.js'), 'utf8').includes('import_meta')) {
    throw new Error('The bundle contains code that cannot work as a single CommonJS file');
}

const packages = new Set(
    Object.values(metafile.outputs)
        .flatMap(({inputs}) => Object.entries(inputs))
        .filter(([, {bytesInOutput}]) => bytesInOutput > 0)
        .map(([path]) => path.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+/)?.[0])
        .filter(Boolean),
);

const notices = [...packages].map((path) => {
    const {name, version, license} = JSON.parse(readFileSync(join(root, path, 'package.json'), 'utf8'));
    const file = readdirSync(join(root, path)).find((entry) => /^licen[sc]e/i.test(entry));
    const text = file && existsSync(join(root, path, file)) ? readFileSync(join(root, path, file), 'utf8').trim() : '';

    return `${name}@${version} (${license})\n\n${text}`.replaceAll('\r\n', '\n').trim();
});

writeFileSync(
    join(root, 'THIRD-PARTY-LICENSES.txt'),
    `${[...new Set(notices)].sort().join(`\n\n${'-'.repeat(80)}\n\n`)}\n`,
);
