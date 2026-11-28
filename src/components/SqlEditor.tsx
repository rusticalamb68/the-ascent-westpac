'use client';

import dynamic from 'next/dynamic';
import { useMemo, useRef } from 'react';
import { sql, PostgreSQL } from '@codemirror/lang-sql';
import { keymap, EditorView } from '@codemirror/view';
import { EditorState, Prec } from '@codemirror/state';
import { acceptCompletion, snippetCompletion, type Completion, type CompletionContext } from '@codemirror/autocomplete';
import { TABLES } from '@/lib/dataset';

const CodeMirror = dynamic(() => import('@uiw/react-codemirror'), {
  ssr: false,
  loading: () => <textarea className="plain" readOnly aria-label="SQL editor loading" defaultValue="" />,
});

const schema: Record<string, string[]> = {};
for (const t of TABLES) if (!t.hidden && !t.staging) schema[t.name] = t.columns.map((c) => c.name);


// Extra suggestions on top of the SQL language pack: every column name (even before a table is chosen),
// and the Snowflake functions and clauses this practice engine understands.
const columnOptions: Completion[] = (() => {
  const by = new Map<string, string[]>();
  for (const [table, cols] of Object.entries(schema)) for (const c of cols) by.set(c, [...(by.get(c) ?? []), table]);
  return [...by.entries()].map(([label, tables]) => ({ label, type: 'property', detail: tables.length > 2 ? `${tables.slice(0, 2).join(', ')} +${tables.length - 2}` : tables.join(', '), boost: 2 }));
})();

const fn = (label: string, detail: string): Completion => snippetCompletion(`${label}(\${})`, { label, detail, type: 'function', boost: 1 });
const snowflakeOptions: Completion[] = [
  fn('COUNT_IF', 'count rows where true'), fn('IFF', 'IFF(cond, a, b)'), fn('NVL', 'NVL(a, replacement)'), fn('NVL2', 'NVL2(a, if_not_null, if_null)'),
  fn('ZEROIFNULL', 'null becomes 0'), fn('DIV0', 'divide, 0 if divisor is 0'), fn('DIV0NULL', 'divide, 0 if divisor is 0 or null'),
  fn('DATEDIFF', 'DATEDIFF(day, from, to)'), fn('DATEADD', 'DATEADD(day, n, date)'), fn('DATE_TRUNC', "DATE_TRUNC(month, date)"),
  fn('TO_DATE', 'text to date'), fn('TO_VARCHAR', 'value to text'), fn('COALESCE', 'first non-null'), fn('NULLIF', 'null if equal'),
  fn('ROUND', 'ROUND(x, places)'), fn('ROW_NUMBER', 'use with OVER (...)'), fn('RANK', 'use with OVER (...)'), fn('DENSE_RANK', 'use with OVER (...)'),
  fn('LAG', 'previous row value'), fn('LEAD', 'next row value'), fn('ARRAY_AGG', 'collect values'),
  { label: 'QUALIFY', type: 'keyword', detail: 'filter on a window function', boost: 1 },
  { label: 'ILIKE', type: 'keyword', detail: 'case-insensitive LIKE', boost: 1 },
  snippetCompletion('LATERAL FLATTEN(input => ${e.payload:sensors}) ${f}', { label: 'LATERAL FLATTEN', detail: 'one row per array element', type: 'keyword', boost: 1 }),
  snippetCompletion('QUALIFY ROW_NUMBER() OVER (PARTITION BY ${} ORDER BY ${}) = 1', { label: 'QUALIFY ROW_NUMBER', detail: 'keep one row per group', type: 'text', boost: 1 }),
  snippetCompletion('OVER (PARTITION BY ${} ORDER BY ${})', { label: 'OVER (PARTITION BY', detail: 'window clause', type: 'text', boost: 0 }),
];

function extraCompletions(context: CompletionContext) {
  const word = context.matchBefore(/\w+/);
  if (!word && !context.explicit) return null;
  const from = word ? word.from : context.pos;
  if (from > 0 && context.state.sliceDoc(from - 1, from) === '.') return null; // dotted paths are handled by the SQL pack
  return { from, options: [...columnOptions, ...snowflakeOptions], validFor: /^\w*$/ };
}

const theme = EditorView.theme({
  '&': { backgroundColor: '#ffffff', color: '#0b1730' },
  '.cm-content': { fontFamily: 'var(--mono)', padding: '12px 0', minHeight: '220px' },
  '.cm-gutters': { backgroundColor: '#f6f9fc', color: '#8496a8', border: 'none' },
  '.cm-activeLine': { backgroundColor: '#f6f9fc' },
  '.cm-activeLineGutter': { backgroundColor: '#e4ecf3' },
});

export function SqlEditor({ value, onChange, onRun }: { value: string; onChange: (v: string) => void; onRun: () => void }) {
  const run = useRef(onRun);
  run.current = onRun;
  const extensions = useMemo(
    () => [
      sql({ dialect: PostgreSQL, schema, upperCaseKeywords: true }),
      Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => { run.current(); return true; } }])),
      EditorState.languageData.of(() => [{ autocomplete: extraCompletions }]),
      Prec.high(keymap.of([{ key: 'Tab', run: acceptCompletion }])),
      theme,
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ 'aria-label': 'SQL editor' }),
    ],
    [],
  );
  return (
    <div className="editor">
      <CodeMirror value={value} onChange={onChange} extensions={extensions} basicSetup={{ foldGutter: false, highlightActiveLine: true }} />
    </div>
  );
}
