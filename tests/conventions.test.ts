import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";
import en from "@/core/localization/en.json";
import tr from "@/core/localization/tr.json";

const src = join(__dirname, "../src");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

describe("conventions", () => {
  it("tr.json ve en.json aynı anahtarlara sahip", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(tr).sort());
  });

  it("ekran katmanları sabit renk yazmıyor", () => {
    const screens = ["app", "features", "shared"].flatMap((dir) => files(join(src, dir)));
    const offenders = screens.filter((file) => /#[0-9a-fA-F]{3,8}\b/.test(readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
  });
});
