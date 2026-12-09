import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseConfig } from "../src/config";

describe("environment config files", () => {
  it.each(["kind", "staging", "production"])("%s.json is accepted by the app as is", (name) => {
    const raw = JSON.parse(readFileSync(join(__dirname, `${name}.json`), "utf8"));
    expect(parseConfig(raw)).toEqual(raw);
  });
});
