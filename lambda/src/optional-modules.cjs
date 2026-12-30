/**
 * htmlnano loads its optional dependencies by name while it runs, which a bundler cannot follow.
 * It treats MODULE_NOT_FOUND as "not installed", so a name that is missing here is skipped
 * without an error.
 */
const modules = {
    cssnano: () => require('cssnano'),
    postcss: () => require('postcss'),
    // The CommonJS build carries its data files; the ES module build reads them from disk.
    svgo: () => require('svgo'),
};

exports.load = async function (name) {
    if (Object.hasOwn(modules, name)) {
        return modules[name]();
    }

    throw Object.assign(new Error(`Cannot find module '${name}'`), {code: 'MODULE_NOT_FOUND'});
}
