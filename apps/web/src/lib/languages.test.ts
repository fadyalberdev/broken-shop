import { expect, test } from "vitest";

import { chooseLanguage } from "./languages";

test.each([
  ["the visitor's own choice wins", "en", "ar", "en"],
  ["a broken cookie is ignored", "<script>", "ar", "ar"],
  ["a regional Arabic browser gets Arabic", undefined, "ar-EG,ar;q=0.9,en;q=0.8", "ar"],
  [
    "the order of preference counts, not the order in the text",
    undefined,
    "ar;q=0.2,en;q=0.9",
    "en",
  ],
  ["the first language we have is used", undefined, "fr-FR,fr;q=0.9,ar;q=0.5", "ar"],
  ["a refused language is not used", undefined, "ar;q=0", "en"],
  ["no language we have means English", undefined, "fr", "en"],
  ["nothing at all means English", undefined, null, "en"],
])("%s", (_, saved, accepted, expected) => {
  expect(chooseLanguage(saved, accepted)).toBe(expected);
});
