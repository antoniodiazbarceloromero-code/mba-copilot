import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSafeDiagram, splitDiagrams } from './diagrams.ts';

test('takes diagrams out of an answer', () => {
  const answer = 'Here it is.\n\n```mermaid\nflowchart TD\n  A["One"] --> B["Two"]\n```\n\nDone.';
  assert.deepEqual(splitDiagrams(answer), {
    text: 'Here it is.\n\nDone.',
    diagrams: ['flowchart TD\n  A["One"] --> B["Two"]'],
  });
});

test('leaves other code blocks and unfinished diagrams in the text', () => {
  const answer = '```js\n1\n```\n\n```mermaid\nflowchart TD';
  assert.deepEqual(splitDiagrams(answer), { text: answer, diagrams: [] });
});

test('refuses diagrams that could reach another site or change settings', () => {
  assert.ok(isSafeDiagram('flowchart TD\n  A["Price"] --> B["Demand"]'));
  assert.ok(!isSafeDiagram('flowchart TD\n  A@{ img: "x.png" }'));
  assert.ok(!isSafeDiagram('flowchart TD\n  A["<img src=x>"]'));
  assert.ok(!isSafeDiagram('flowchart TD\n  click A "https://example.com"'));
  assert.ok(!isSafeDiagram('flowchart TD\n  style A fill:url(//example.com)'));
  assert.ok(!isSafeDiagram('%%{init: {"theme": "dark"}}%%\nflowchart TD'));
});
