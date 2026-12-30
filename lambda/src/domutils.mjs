/**
 * domutils 4 stopped exporting these domhandler helpers. The css-select, cheerio-select and
 * cheerio releases that mjml depends on still import them from domutils.
 */
export * from 'domutils';
export { hasChildren, isCDATA, isComment, isDocument, isTag, isText } from 'domhandler';
