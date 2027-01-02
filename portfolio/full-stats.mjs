import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const darkPalette = {
  "#1b1b1b": "#080808",
  "#1f1f1f": "#0a0a0a",
  "#242424": "#101010",
  "#2a2a2a": "#151515",
  "#353535": "#202020",
  "#474747": "#262626",
  "#424242": "#282828",
  "#111111": "#050505",
  "#d4d4d4": "#bdbdbd",
  "#c6c6c6": "#a6a6a6",
  "#919191": "#858585",
};

function patchAbout(readme) {
  const block =
    '<picture><source media="(prefers-color-scheme: dark)" srcset="portfolio/about-compact-dark.svg"><img src="portfolio/about-compact-light.svg" width="100%" alt="About: Full-stack development, desktop utilities, web and game visuals."></picture>';
  const re =
    /<picture>(?:(?!<\/?picture\b)[\s\S])*?srcset="(?:assets\/about|portfolio\/about-compact)-dark\.svg(?:\?[^"]*)?"(?:(?!<\/?picture\b)[\s\S])*?<\/picture>/;
  if (!re.test(readme)) throw new Error("Missing About section in README.md");
  return readme.replace(re, block).replace(/\n{3,}/g, "\n\n");
}

function removeCredit(readme) {
  return readme
    .replace(
      /(?:<a\b[^>]*>)?<picture>(?:(?!<\/?picture\b)[\s\S])*?srcset="assets\/credit-dark\.svg(?:\?[^"]*)?"(?:(?!<\/?picture\b)[\s\S])*?<\/picture>(?:<\/a>)?\r?\n?/g,
      ""
    )
    .replace(/\n{3,}/g, "\n\n");
}

function applyDarkPalette(readme) {
  const paths = new Set(
    [...readme.matchAll(/(?:srcset|src)="([^"?]+-dark\.svg)(?:\?[^"]*)?"/g)].map((m) => m[1])
  );
  for (const path of paths) {
    const oldSvg = readFileSync(path, "utf8");
    let svg = oldSvg.replace(/#[0-9a-fA-F]{6}\b/g, (c) => darkPalette[c.toLowerCase()] ?? c);
    if (path === "assets/wave-dark.svg") {
      svg = svg.replace(/#ffffff\b/gi, "#777777");
    }
    if (svg !== oldSvg) writeFileSync(path, svg);
  }
  return readme;
}

function refreshProfileAssets(readme) {
  return readme.replace(
    /((?:assets|portfolio)\/[\w-]+-(?:dark|light)\.svg)(?:\?v=[a-zA-Z0-9_-]+)?/g,
    (_, name) => {
      const version = createHash("sha256").update(readFileSync(name)).digest("hex").slice(0, 12);
      return `${name}?v=${version}`;
    }
  );
}

const current = readFileSync("README.md", "utf8");
const updated = refreshProfileAssets(applyDarkPalette(removeCredit(patchAbout(current))));
if (updated !== current) {
  writeFileSync("README.md", updated);
}
