interface BuiltInThemeDefinition {
  readonly name:
    | "Mocha"
    | "Frappe"
    | "Macchiato"
    | "Monokai"
    | "Tokyo"
    | "Tomorrow"
    | "One"
    | "Rosepine"
    | "Dracula";
  readonly slug:
    | "mocha"
    | "frappe"
    | "macchiato"
    | "monokai"
    | "tokyo"
    | "tomorrow"
    | "one"
    | "rosepine"
    | "dracula";
  readonly description: string;
  readonly previewBg: string;
  readonly previewCard: string;
  readonly previewText: string;
  readonly previewAccent: string;
  readonly previewAccentText: string;
  readonly previewSecondary: string;
}

/**
 * Single source of truth for GetAt.Me's 9 built-in profile themes defined in `app/globals.css`.
 * Preview tokens maintain WCAG AA (>= 4.5:1) contrast for visual wireframe swatches.
 */
export const BUILT_IN_THEMES: readonly BuiltInThemeDefinition[] = [
  {
    name: "Mocha",
    slug: "mocha",
    description: "Deep slate navy with crisp sapphire and soft pink accents.",
    previewBg: "#1e1e2e",
    previewCard: "#181825",
    previewText: "#cdd6f4",
    previewAccent: "#74c7ec",
    previewAccentText: "#11111b",
    previewSecondary: "#f5c2e7",
  },
  {
    name: "Frappe",
    slug: "frappe",
    description: "Muted slate blue paired with cool teal and warm coral highlights.",
    previewBg: "#303446",
    previewCard: "#292c3c",
    previewText: "#c6d0f5",
    previewAccent: "#81c8be",
    previewAccentText: "#232634",
    previewSecondary: "#ea999c",
  },
  {
    name: "Macchiato",
    slug: "macchiato",
    description: "Balanced midnight indigo with calm teal and blush accents.",
    previewBg: "#24273a",
    previewCard: "#1e2030",
    previewText: "#cad3f5",
    previewAccent: "#8bd5ca",
    previewAccentText: "#181926",
    previewSecondary: "#f5bde6",
  },
  {
    name: "Monokai",
    slug: "monokai",
    description: "Warm charcoal studio aesthetic with electric cyan and magenta.",
    previewBg: "#272822",
    previewCard: "#2e2f28",
    previewText: "#f8f8f2",
    previewAccent: "#66d9ef",
    previewAccentText: "#1b1c17",
    previewSecondary: "#f92672",
  },
  {
    name: "Tokyo",
    slug: "tokyo",
    description: "Deep twilight indigo with luminous cobalt blue and violet.",
    previewBg: "#1a1b2e",
    previewCard: "#16213e",
    previewText: "#c0caf5",
    previewAccent: "#7aa2f7",
    previewAccentText: "#11111b",
    previewSecondary: "#bb9af7",
  },
  {
    name: "Tomorrow",
    slug: "tomorrow",
    description: "Editorial dark graphite with restrained steel blue and lavender.",
    previewBg: "#1d1f21",
    previewCard: "#282a2e",
    previewText: "#c5c8c6",
    previewAccent: "#81a2be",
    previewAccentText: "#11111b",
    previewSecondary: "#b294bb",
  },
  {
    name: "One",
    slug: "one",
    description: "Clean modern charcoal with bright sky blue and crisp contrast.",
    previewBg: "#282c34",
    previewCard: "#21252b",
    previewText: "#d7dae0",
    previewAccent: "#61afef",
    previewAccentText: "#11111b",
    previewSecondary: "#c678dd",
  },
  {
    name: "Rosepine",
    slug: "rosepine",
    description: "Warm plum obsidian with muted gold and rose-quartz highlights.",
    previewBg: "#191724",
    previewCard: "#1f1d2e",
    previewText: "#e0def4",
    previewAccent: "#f6c177",
    previewAccentText: "#191724",
    previewSecondary: "#eb6f92",
  },
  {
    name: "Dracula",
    slug: "dracula",
    description: "High-energy midnight violet with bright lavender and pink.",
    previewBg: "#282a36",
    previewCard: "#21222c",
    previewText: "#f8f8f2",
    previewAccent: "#bd93f9",
    previewAccentText: "#11111b",
    previewSecondary: "#ff79c6",
  },
] as const;

export type ThemeSlug = (typeof BUILT_IN_THEMES)[number]["slug"];

export const BUILT_IN_THEME_BY_SLUG: ReadonlyMap<ThemeSlug, BuiltInThemeDefinition> = new Map(
  BUILT_IN_THEMES.map((theme) => [theme.slug, theme]),
);
