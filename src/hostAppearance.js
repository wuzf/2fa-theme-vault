const accents = {
  cobalt: {
    light: {
      accent: "#1557d0",
      accentHover: "#0f44a6",
      accentText: "#ffffff",
      selected: "#e0ecff",
    },
    dark: {
      accent: "#7cacf8",
      accentHover: "#9dc1fc",
      accentText: "#081e42",
      selected: "#1c355c",
    },
  },
  navy: {
    light: {
      accent: "#1e3a5f",
      accentHover: "#152a47",
      accentText: "#ffffff",
      selected: "#dde7f5",
    },
    dark: {
      accent: "#93b8e8",
      accentHover: "#b0cef2",
      accentText: "#0b1c33",
      selected: "#1f3452",
    },
  },
  teal: {
    light: {
      accent: "#0e6973",
      accentHover: "#0a5159",
      accentText: "#ffffff",
      selected: "#dcf2f5",
    },
    dark: {
      accent: "#67d4df",
      accentHover: "#8ee2ea",
      accentText: "#06282c",
      selected: "#14393e",
    },
  },
};

export function hostAppearance(settings = {}, dark = false) {
  const choice = accents[settings.accent] || accents.cobalt;
  const palette = dark ? choice.dark : choice.light;
  return {
    surface: dark ? "#152030" : "#ffffff",
    subtle: dark ? "#0c131d" : "#f2f5f9",
    hover: dark ? "#1e2d42" : "#e6ecf4",
    text: dark ? "#eaf0f8" : "#0f1c2e",
    muted: dark ? "#93a4bc" : "#55657a",
    line: dark ? "#26374f" : "#d7e0ec",
    stroke: dark ? "#475c78" : "#94a3b8",
    accent: palette.accent,
    accentHover: palette.accentHover,
    accentText: palette.accentText,
    selected: palette.selected,
    danger: dark ? "#ff8982" : "#c5221f",
    dangerBackground: dark ? "#421918" : "#fce8e6",
    dangerFill: dark ? "#ff8982" : "#c5221f",
    dangerFillHover: dark ? "#ffaba6" : "#9e1a18",
    dangerText: dark ? "#2e0706" : "#ffffff",
    warning: dark ? "#f7c95c" : "#855300",
    warningBackground: dark ? "#382b0c" : "#fef3d6",
    success: dark ? "#6dd58c" : "#137333",
    successBackground: dark ? "#12361f" : "#e6f4ea",
    radius: 12,
    controlRadius: 8,
    borderWidth: 1,
    shadow: { x: 0, y: 4, blur: 16, spread: 0, color: "#0a192f14" },
    controlShadow: null,
    fontFamily: [
      "system-ui",
      "-apple-system",
      "Segoe UI",
      "Roboto",
      "PingFang SC",
      "Microsoft YaHei",
      "sans-serif",
    ],
  };
}
