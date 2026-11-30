import assert from 'node:assert/strict';
import test from 'node:test';
import { findings } from './check-public-files.mjs';

const kinds = (text, file = 'a.js') => findings(file, text).map((item) => item.kind);
// Built at run time so this file itself stays clean.
test('keys, user folders, private mails and private files are found', () => {
  assert.deepEqual(kinds('x = "' + 'AIza' + 'a'.repeat(35) + '"'), ['Google/Gemini key']);
  assert.deepEqual(kinds('sk_' + 'a1'.repeat(24)), ['ElevenLabs key']);
  assert.deepEqual(kinds('const OPENAIP_KEY = "' + 'ab12'.repeat(8) + '";'), ['key or token in code']);
  assert.deepEqual(kinds('C:\\\\Users\\\\' + 'somebody' + '\\\\x'), ['user folder path']);
  assert.deepEqual(kinds('/Users/' + 'somebody/x'), ['user folder path']);
  assert.deepEqual(kinds('mail: somebody' + '@icloud.com'), ['private mail address']);
  assert.deepEqual(kinds('', 'ga-tracker-client/tracker-config.json'), ['private file']);
});
test('placeholders and ordinary text pass', () => {
  assert.deepEqual(kinds('C:\\Users\\Pilot\\AppData /Users/me/x info@vfr-multitool.de token = "short" sk-test'), []);
});

test('local private values are found next to pilot words only', () => {
  const kinds = (text, values) => findings('a.js', text, values).map((item) => item.kind);
  assert.deepEqual(kinds("const PIN = 90210;", ['90210']), ['private PIN or value']);
  assert.deepEqual(kinds("const PIN = 190210;", ['90210']), []);
  assert.deepEqual(kinds('elevation 90210', ['90210']), []);
  assert.deepEqual(kinds("const PIN = 90210;", []), []);
});

test('an unknown PIN in code is found, invented example PINs and other numbers pass', () => {
  const pin = '73' + '19' + '04';
  assert.deepEqual(kinds('const ' + 'PIN = "' + pin + '";'), ['PIN in code (real? invented ones belong in EXAMPLE_PINS)']);
  assert.deepEqual(kinds('{ "pin' + '": "' + pin + '" }').length, 1);
  assert.deepEqual(kinds('const ' + 'PIN = "1234"; const altitude = "' + pin + '";'), []);
  assert.deepEqual(kinds('', 'ga-tracker-client/sim-test.js'), ['private file']);
});
