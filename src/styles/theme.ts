import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

// "Ceia em família": warm paper ground, pine green and cranberry red, a touch
// of gold for small ornaments. Light mode only, large type and touch targets,
// since the whole family (grandparents included) uses it on the phone.
const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        pine: {
          50: { value: "#EEF5F1" },
          100: { value: "#E6EFE9" },
          200: { value: "#CFE3D7" },
          300: { value: "#9DC2AE" },
          400: { value: "#5E937A" },
          500: { value: "#2F6A52" },
          600: { value: "#1F4D3A" },
          700: { value: "#163A2B" },
          800: { value: "#10291F" },
          900: { value: "#0A1A13" },
          950: { value: "#05100B" },
        },
        berry: {
          50: { value: "#FDF3F2" },
          100: { value: "#FBE9E6" },
          200: { value: "#EBC4C1" },
          300: { value: "#DB8F8A" },
          400: { value: "#C2403A" },
          500: { value: "#B3362F" },
          600: { value: "#A8322D" },
          700: { value: "#8E2A26" },
          800: { value: "#6E201D" },
          900: { value: "#4A1614" },
          950: { value: "#2E0D0C" },
        },
        gold: {
          50: { value: "#FFFAEC" },
          100: { value: "#FFF4D6" },
          200: { value: "#F6EAD0" },
          300: { value: "#E8CF8E" },
          400: { value: "#D9BF7C" },
          500: { value: "#C99A3B" },
          600: { value: "#A87C25" },
          700: { value: "#8A5A12" },
          800: { value: "#6B460E" },
          900: { value: "#4A3A12" },
          950: { value: "#2E240B" },
        },
        sand: {
          50: { value: "#FFFDF9" },
          100: { value: "#FBF6EE" },
          200: { value: "#F3ECE0" },
          300: { value: "#EADFD0" },
          400: { value: "#D8CBB9" },
          500: { value: "#9A8B7E" },
          600: { value: "#5E5249" },
          700: { value: "#4A3F37" },
          800: { value: "#2A211C" },
          900: { value: "#1C1612" },
          950: { value: "#110D0A" },
        },
      },
      fonts: {
        heading: { value: "Fraunces, Georgia, serif" },
        body: { value: "Nunito, system-ui, sans-serif" },
        mono: { value: "ui-monospace, Menlo, Consolas, monospace" },
      },
      radii: {
        card: { value: "20px" },
        control: { value: "14px" },
      },
    },
    semanticTokens: {
      colors: {
        // App surfaces and text
        bg: {
          DEFAULT: { value: "{colors.sand.100}" },
          card: { value: "white" },
          subtle: { value: "{colors.sand.200}" },
          input: { value: "{colors.sand.50}" },
        },
        fg: {
          DEFAULT: { value: "{colors.sand.800}" },
          muted: { value: "{colors.sand.600}" },
          subtle: { value: "{colors.sand.700}" },
        },
        border: {
          DEFAULT: { value: "{colors.sand.300}" },
          input: { value: "{colors.sand.400}" },
        },
        // Palettes usable with colorPalette="pine" | "berry" | "gold"
        pine: {
          contrast: { value: "white" },
          fg: { value: "{colors.pine.600}" },
          subtle: { value: "{colors.pine.100}" },
          muted: { value: "{colors.pine.200}" },
          emphasized: { value: "{colors.pine.300}" },
          solid: { value: "{colors.pine.600}" },
          focusRing: { value: "{colors.pine.500}" },
        },
        berry: {
          contrast: { value: "white" },
          fg: { value: "{colors.berry.700}" },
          subtle: { value: "{colors.berry.100}" },
          muted: { value: "{colors.berry.200}" },
          emphasized: { value: "{colors.berry.300}" },
          solid: { value: "{colors.berry.600}" },
          focusRing: { value: "{colors.berry.500}" },
        },
        gold: {
          contrast: { value: "{colors.gold.900}" },
          fg: { value: "{colors.gold.700}" },
          subtle: { value: "{colors.gold.100}" },
          muted: { value: "{colors.gold.300}" },
          emphasized: { value: "{colors.gold.400}" },
          solid: { value: "{colors.gold.500}" },
          focusRing: { value: "{colors.gold.500}" },
        },
      },
    },
    recipes: {
      button: {
        base: {
          borderRadius: "control",
          fontWeight: "800",
        },
        variants: {
          size: {
            lg: { h: "14", minW: "14", textStyle: "lg", px: "5" },
            md: { h: "12", minW: "12", textStyle: "md", px: "4" },
          },
        },
        defaultVariants: {
          size: "lg",
        },
      },
      input: {
        base: {
          borderRadius: "control",
          bg: "bg.input",
          color: "fg",
          _placeholder: { color: "sand.500" },
        },
        variants: {
          size: {
            lg: { h: "14", textStyle: "lg", px: "4" },
          },
          variant: {
            outline: {
              borderWidth: "2px",
              borderColor: "border.input",
              focusVisibleRing: "inside",
              focusRingColor: "pine.focusRing",
            },
          },
        },
        defaultVariants: {
          size: "lg",
        },
      },
      textarea: {
        base: {
          borderRadius: "control",
          bg: "bg.input",
          color: "fg",
          lineHeight: "1.4",
          _placeholder: { color: "sand.500" },
        },
        variants: {
          size: {
            lg: { px: "4", py: "3.5", textStyle: "lg", scrollPaddingBottom: "3.5" },
          },
          variant: {
            outline: {
              borderWidth: "2px",
              borderColor: "border.input",
              focusVisibleRing: "inside",
              focusRingColor: "pine.focusRing",
            },
          },
        },
        defaultVariants: {
          size: "lg",
        },
      },
    },
  },
  globalCss: {
    // Default palette for buttons and other palette-aware components
    html: {
      colorPalette: "pine",
    },
    body: {
      bg: "bg",
      color: "fg",
      fontFamily: "body",
      fontSize: "17px",
      lineHeight: "1.45",
      WebkitTapHighlightColor: "transparent",
    },
    "h1, h2, h3": {
      fontFamily: "heading",
    },
    a: {
      color: "pine.600",
    },
  },
});

export const system = createSystem(defaultConfig, config);
