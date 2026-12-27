import { Parser, Language } from 'web-tree-sitter';
import { fileURLToPath } from 'node:url';

let initialization;
const languages = new Map();

async function languageFor(kind) {
  initialization ??= Parser.init();
  await initialization;
  if (!languages.has(kind)) {
    const location = fileURLToPath(new URL(
      `../node_modules/tree-sitter-${kind}/tree-sitter-${kind}.wasm`, import.meta.url));
    languages.set(kind, Language.load(location));
  }
  return languages.get(kind);
}

export async function parseSource(source, extension) {
  const kind = extension === '.py' ? 'python'
    : ['.js', '.mjs', '.jsx'].includes(extension) ? 'javascript' : null;
  if (!kind) return null;
  const language = await languageFor(kind);
  const parser = new Parser();
  try {
    parser.setLanguage(language);
    const tree = parser.parse(source);
    if (!tree) throw new Error('Parser returned no syntax tree.');
    try {
      const symbols = [], imports = [];
      function visit(node) {
        if (['function_declaration', 'class_declaration', 'function_definition', 'class_definition'].includes(node.type)) {
          const name = node.childForFieldName('name')?.text;
          if (name) symbols.push(name);
        }
        if (node.type === 'import_statement' || node.type === 'import_from_statement') {
          const module = node.childForFieldName('source') || node.childForFieldName('module_name');
          if (module) imports.push(module.text.replace(/^['"]|['"]$/g, ''));
          else if (kind === 'python') {
            for (const child of node.namedChildren) {
              if (child.type === 'dotted_name') imports.push(child.text);
              if (child.type === 'aliased_import') imports.push(child.childForFieldName('name')?.text || child.text);
            }
          }
        }
        for (const child of node.namedChildren) visit(child);
      }
      visit(tree.rootNode);
      return { symbols: [...new Set(symbols)], imports: [...new Set(imports)].sort() };
    } finally { tree.delete(); }
  } finally { parser.delete(); }
}
