// Tests für Geldbeträge in der Oberfläche (app.js läuft im Browser, darum werden
// die zwei reinen Rechenfunktionen hier aus dem Quelltext geholt).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const pick = (name) => source.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
const { roundMoney, parseMoneyStrict } = new Function(`${pick("roundMoney")}\n${pick("parseMoneyStrict")}\nreturn { roundMoney, parseMoneyStrict };`)();

test("roundMoney rundet kaufmännisch, auch bei größeren Beträgen", () => {
  const cases = [[1.005, 1.01], [0.285, 0.29], [2.675, 2.68], [10.075, 10.08], [8.345, 8.35], [1234.565, 1234.57], [4.35, 4.35], [20.15 / 2, 10.08], [0.1 + 0.2, 0.3], [-10.075, -10.08], [0, 0]];
  for (const [input, expected] of cases) assert.equal(roundMoney(input), expected, String(input));
  assert.ok(!Object.is(roundMoney(-0.001), -0), "keine negative Null");
  assert.equal(roundMoney("abc"), 0);
});

test("parseMoneyStrict liest deutsche Beträge", () => {
  const cases = [["1,50", 1.5], ["1.234,50", 1234.5], ["1.234", 1234], ["0.50", 0.5], ["0.085", 0.085], ["12 €", 12], ["abc", NaN], ["", NaN], ["-5", NaN]];
  for (const [input, expected] of cases) assert.ok(Object.is(parseMoneyStrict(input), expected), `${input} -> ${parseMoneyStrict(input)}`);
});
