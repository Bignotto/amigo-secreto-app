import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        gray: {
          "900": { value: "#181B23" },
          "800": { value: "#1f2029" },
          "700": { value: "#353646" },
          "600": { value: "#4b4d63" },
          "500": { value: "#616480" },
          "400": { value: "#797d9a" },
          "300": { value: "#9699b0" },
          "200": { value: "#b3b5c6" },
          "100": { value: "#d1d2dc" },
          "50": { value: "#eeeef2" },
        },
      },
      fonts: {
        heading: { value: "Roboto" },
        body: { value: "Roboto" },
      },
    },
  },
  globalCss: {
    body: {
      bg: "gray.900",
      color: "gray.50",
    },
  },
});

export const system = createSystem(defaultConfig, config);
