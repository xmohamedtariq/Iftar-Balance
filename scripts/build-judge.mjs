import {copyFile, mkdir, readFile, writeFile} from 'node:fs/promises';
import {renderJudgeEntry} from '../src/judge-entry.mjs';

const source = new URL('../', import.meta.url);
const output = new URL('dist/', source);

await mkdir(output, {recursive: true});
await Promise.all([
  'public/judge/judge.css',
  'public/judge/judge.mjs',
  'public/favicon.svg',
  'src/engine.mjs',
  'src/judge-workflow.mjs'
].map(path => copyFile(new URL(path, source), new URL(path.split('/').at(-1), output))));

const html = await readFile(new URL('public/judge/index.html', source), 'utf8');
await writeFile(new URL('index.html', output), renderJudgeEntry(html, process.env.JUDGE_WORKSPACE_URL));
