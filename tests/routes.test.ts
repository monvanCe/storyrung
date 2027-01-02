import { existsSync } from "fs";
import { join } from "path";

const routes = [
  "(tabs)/index", "welcome", "language", "onboarding", "(tabs)/profile", "settings", "feedback", "paywall",
  "library", "category/[id]", "new-story", "writing/[jobId]", "series/[id]", "story/[id]", "read/[chapterId]",
  "read/[chapterId]/settings", "chapter-end/[chapterId]", "book-done/[storyId]", "(tabs)/words",
  "word/[lemmaId]", "(tabs)/ladder", "level/down",
];

describe("routes", () => {
  it.each(routes)("%s route file exists", (route) => {
    expect(existsSync(join(__dirname, "../src/app", `${route}.tsx`))).toBe(true);
  });
});
