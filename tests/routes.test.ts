import { existsSync } from "fs";
import { join } from "path";

const routes = [
  "index", "welcome", "language", "onboarding", "profile", "settings", "feedback", "paywall",
  "library", "category/[id]", "new-story", "writing/[jobId]", "series/[id]", "read/[chapterId]",
  "read/[chapterId]/settings", "chapter-end/[chapterId]", "book-done/[storyId]", "words/index",
  "words/[lemmaId]", "level/up", "level/down",
];

describe("routes", () => {
  it.each(routes)("%s route file exists", (route) => {
    expect(existsSync(join(__dirname, "../src/app", `${route}.tsx`))).toBe(true);
  });
});
