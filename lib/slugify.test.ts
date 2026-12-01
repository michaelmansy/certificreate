import { describe, expect, it } from "vitest";
import { slugify } from "./slugify";

describe("slugify", () => {
  it("lowercases and hyphenates words", () => {
    expect(slugify("Jane Doe")).toBe("jane-doe");
  });

  it("collapses runs of non-alphanumeric characters into one hyphen", () => {
    expect(slugify("Intro to CSS!!  & HTML")).toBe("intro-to-css-html");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("  --Leading and trailing--  ")).toBe("leading-and-trailing");
  });

  it("returns an empty string for input with no alphanumeric characters", () => {
    expect(slugify("***")).toBe("");
  });
});
