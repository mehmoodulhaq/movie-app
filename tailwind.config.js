/** @type {import('tailwindcss').Config} */

const { fontFamily } = require('tailwindcss/defaultTheme')
const plugin = require('tailwindcss/plugin');

module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Color Palette
      colors: {
        primary: {
          50: "#F0FDF8",
          100: "#DFFEF3",
          200: "#BFFDE9",
          300: "#7FFACE",
          400: "#4FD9A3",
          500: "#2BD17E",
          600: "#21A566",
          700: "#18794D",
          800: "#104D33",
          900: "#082819",
          DEFAULT: "#2BD17E",
        },
        error: {
          50: "#FEF3F3",
          100: "#FDE8E8",
          200: "#FDD1D1",
          300: "#FC9999",
          400: "#FB6161",
          500: "#EB5757",
          600: "#BC4646",
          700: "#8D3434",
          800: "#5E2323",
          900: "#2F1111",
          DEFAULT: "#EB5757",
        },
        background: {
          50: "#1A5975",
          100: "#134759",
          200: "#0D3A45",
          300: "#093545",
          400: "#082C39",
          500: "#061F2A",
          600: "#051820",
          700: "#041116",
          800: "#02080C",
          900: "#010405",
          DEFAULT: "#093545",
        },
        input: {
          50: "#3D7395",
          100: "#375A7B",
          200: "#314261",
          300: "#2B2A47",
          400: "#224957",
          500: "#1C3D4D",
          600: "#163143",
          700: "#102539",
          800: "#0A192F",
          900: "#040D25",
          DEFAULT: "#224957",
        },
        card: {
          50: "#1A4959",
          100: "#14404F",
          200: "#0E3745",
          300: "#092C39",
          400: "#08252F",
          500: "#061E25",
          600: "#05171B",
          700: "#041011",
          800: "#020907",
          900: "#010203",
          DEFAULT: "#092C39",
        },
        neutral: {
          50: "#F9FAFB",
          100: "#F3F4F6",
          200: "#E5E7EB",
          300: "#D1D5DB",
          400: "#9CA3AF",
          500: "#6B7280",
          600: "#4B5563",
          700: "#374151",
          800: "#1F2937",
          900: "#111827",
        },
      },

      // Typography
      fontFamily: {
        // This overrides the default 'font-sans' with Montserrat
        sans: ['var(--font-montserrat)', ...fontFamily.sans],
      },

      fontSize: {
        // Headings
        "h1": ["64px", { lineHeight: "80px", letterSpacing: "0%" }],
        "h2": ["48px", { lineHeight: "56px", letterSpacing: "0%" }],
        "h3": ["32px", { lineHeight: "40px", letterSpacing: "0%" }],
        "h4": ["24px", { lineHeight: "32px", letterSpacing: "0%" }],
        "h5": ["20px", { lineHeight: "24px", letterSpacing: "0%" }],
        "h6": ["16px", { lineHeight: "24px", letterSpacing: "0%" }],

        // Body
        "body-lg": ["20px", { lineHeight: "32px", letterSpacing: "0%" }],
        "body-regular": ["16px", { lineHeight: "24px", letterSpacing: "0%" }],
        "body-sm": ["14px", { lineHeight: "24px", letterSpacing: "0%" }],
        "body-xs": ["12px", { lineHeight: "24px", letterSpacing: "0%" }],

        // Caption
        "caption": ["14px", { lineHeight: "16px", letterSpacing: "0%" }],
      },

      fontWeight: {
        thin: "100",
        extralight: "200",
        light: "300",
        normal: "400",
        medium: "500",
        semibold: "600",
        bold: "700",
        extrabold: "800",
        black: "900",
      },

      lineHeight: {
        tight: "1.2",
        normal: "1.5",
        relaxed: "1.75",
        loose: "2",
      },

      letterSpacing: {
        tighter: "-0.05em",
        tight: "-0.025em",
        normal: "0em",
        wide: "0.025em",
        wider: "0.05em",
        widest: "0.1em",
      },

      // Spacing
      spacing: {
        0: "0px",
        0.5: "2px",
        1: "4px",
        2: "8px",
        3: "12px",
        4: "16px",
        6: "24px",
        8: "32px",
        10: "40px",
        12: "48px",
        16: "64px",
        20: "80px",
        30: "120px",
        40: "160px",
      },

      padding: {
        0: "0px",
        0.5: "2px",
        1: "4px",
        2: "8px",
        3: "12px",
        4: "16px",
        6: "24px",
        8: "32px",
        10: "40px",
        12: "48px",
        16: "64px",
        20: "80px",
        30: "120px",
        40: "160px",
      },


      // Grid System
      gridTemplateColumns: {
        1: "repeat(1, minmax(0, 1fr))",
        2: "repeat(2, minmax(0, 1fr))",
        3: "repeat(3, minmax(0, 1fr))",
        4: "repeat(4, minmax(0, 1fr))",
        6: "repeat(6, minmax(0, 1fr))",
        12: "repeat(12, minmax(0, 1fr))",
        auto: "auto",
        "fit-sm": "repeat(auto-fit, minmax(120px, 1fr))",
        "fit-md": "repeat(auto-fit, minmax(200px, 1fr))",
        "fit-lg": "repeat(auto-fit, minmax(280px, 1fr))",
        "fit-lg-fill": "repeat(auto-fill, minmax(280px, 1fr))",
      },

      gap: {
        "gutter": "24px",
        "margin": "120px",
      },

      maxWidth: {
        "1440px": "1440px",
        "1280px": "1280px",
        "1200px": "1200px",
        "1024px": "1024px",
        "768px": "768px",
        "640px": "640px",
        "428px": "428px",
      },

      padding: {
        "margin": "120px",
        "gutter": "24px",
      },

      // Border Radius
      borderRadius: {
        none: "0px",
        sm: "4px",
        DEFAULT: "40px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        "2xl": "24px",
        "3xl": "32px",
        full: "9999px",
      },

      // Shadow / Elevation
      boxShadow: {
        none: "none",
        sm: "0px 1px 2px 0px rgba(0, 0, 0, 0.05)",
        DEFAULT: "0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px 0px rgba(0, 0, 0, 0.06)",
        md: "0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -1px rgba(0, 0, 0, 0.06)",
        lg: "0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -2px rgba(0, 0, 0, 0.05)",
        xl: "0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 10px 10px -5px rgba(0, 0, 0, 0.04)",
        "2xl": "0px 25px 50px -12px rgba(0, 0, 0, 0.25)",
      },

      // Opacity
      opacity: {
        0: "0%",
        5: "5%",
        10: "10%",
        20: "20%",
        25: "25%",
        30: "30%",
        40: "40%",
        50: "50%",
        60: "60%",
        70: "70%",
        75: "75%",
        80: "80%",
        90: "90%",
        95: "95%",
        100: "100%",
      },

      // Transitions
      transitionDuration: {
        75: "75ms",
        100: "100ms",
        150: "150ms",
        200: "200ms",
        300: "300ms",
        500: "500ms",
        700: "700ms",
        1000: "1000ms",
      },

      transitionTimingFunction: {
        smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
        bounce: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
      },
    },
  },

  plugins: [
    plugin(function ({ addComponents }) {
      addComponents({
        // Container with grid margins
        ".container-custom": {
          maxWidth: "1440px",
          marginLeft: "auto",
          marginRight: "auto",
          paddingLeft: "120px",
          paddingRight: "120px",
        },

        // ============ TYPOGRAPHY COMPONENTS ============
        ".h1": {
          fontSize: "64px",
          lineHeight: "80px",
          fontWeight: "600",
          fontFamily: "Montserrat, sans-serif",
        },
        ".h2": {
          fontSize: "48px",
          lineHeight: "56px",
          fontWeight: "600",
          fontFamily: "Montserrat, sans-serif",
        },
        ".h3": {
          fontSize: "32px",
          lineHeight: "40px",
          fontWeight: "600",
          fontFamily: "Montserrat, sans-serif",
        },
        ".h4": {
          fontSize: "24px",
          lineHeight: "32px",
          fontWeight: "700",
          fontFamily: "Montserrat, sans-serif",
        },
        ".h5": {
          fontSize: "20px",
          lineHeight: "24px",
          fontWeight: "700",
          fontFamily: "Montserrat, sans-serif",
        },
        ".h6": {
          fontSize: "16px",
          lineHeight: "24px",
          fontWeight: "700",
          fontFamily: "Montserrat, sans-serif",
        },

        ".body-lg": {
          fontSize: "20px",
          lineHeight: "32px",
          fontWeight: "400",
          fontFamily: "Montserrat, sans-serif",
        },
        ".body-regular": {
          fontSize: "16px",
          lineHeight: "24px",
          fontWeight: "400",
          fontFamily: "Montserrat, sans-serif",
        },
        ".body-sm": {
          fontSize: "14px",
          lineHeight: "24px",
          fontWeight: "400",
          fontFamily: "Montserrat, sans-serif",
        },
        ".body-xs": {
          fontSize: "12px",
          lineHeight: "24px",
          fontWeight: "400",
          fontFamily: "Montserrat, sans-serif",
        },

        ".caption": {
          fontSize: "14px",
          lineHeight: "16px",
          fontWeight: "400",
          fontFamily: "Montserrat, sans-serif",
        },

        // ============ BUTTON COMPONENTS ============
        ".btn": {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: "24px",
          paddingRight: "24px",
          paddingTop: "12px",
          paddingBottom: "12px",
          fontWeight: "600",
          borderRadius: "40px",
          transitionProperty: "all",
          transitionDuration: "200ms",
        },
        ".btn-primary": {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: "24px",
          paddingRight: "24px",
          paddingTop: "12px",
          paddingBottom: "12px",
          fontWeight: "600",
          borderRadius: "40px",
          transitionProperty: "all",
          transitionDuration: "200ms",
          backgroundColor: "#2BD17E",
          color: "#ffffff",
          "&:hover": {
            backgroundColor: "#21A566",
          },
          "&:active": {
            backgroundColor: "#18794D",
          },
        },
        ".btn-secondary": {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: "24px",
          paddingRight: "24px",
          paddingTop: "12px",
          paddingBottom: "12px",
          fontWeight: "600",
          borderRadius: "40px",
          transitionProperty: "all",
          transitionDuration: "200ms",
          backgroundColor: "#092C39",
          color: "#ffffff",
          "&:hover": {
            backgroundColor: "#0E3745",
          },
          "&:active": {
            backgroundColor: "#14404F",
          },
        },
        ".btn-error": {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: "24px",
          paddingRight: "24px",
          paddingTop: "12px",
          paddingBottom: "12px",
          fontWeight: "600",
          borderRadius: "40px",
          transitionProperty: "all",
          transitionDuration: "200ms",
          backgroundColor: "#EB5757",
          color: "#ffffff",
          "&:hover": {
            backgroundColor: "#BC4646",
          },
          "&:active": {
            backgroundColor: "#8D3434",
          },
        },
        ".btn-ghost": {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: "24px",
          paddingRight: "24px",
          paddingTop: "12px",
          paddingBottom: "12px",
          fontWeight: "600",
          borderRadius: "40px",
          transitionProperty: "all",
          transitionDuration: "200ms",
          backgroundColor: "transparent",
          color: "#2BD17E",
          borderWidth: "1px",
          borderColor: "#2BD17E",
          "&:hover": {
            backgroundColor: "#2BD17E",
            color: "#ffffff",
          },
        },

        // ============ CARD COMPONENTS ============
        ".card": {
          backgroundColor: "#092C39",
          borderRadius: "40px",
          padding: "20px",
          boxShadow: "0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -1px rgba(0, 0, 0, 0.06)",
          transitionProperty: "all",
          transitionDuration: "200ms",
          "&:hover": {
            boxShadow: "0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -2px rgba(0, 0, 0, 0.05)",
          },
        },

        // ============ INPUT COMPONENTS ============
        ".input": {
          width: "100%",
          backgroundColor: "#224957",
          color: "#ffffff",
          borderWidth: "1px",
          borderColor: "#2B2A47",
          borderRadius: "12px",
          paddingLeft: "16px",
          paddingRight: "16px",
          paddingTop: "12px",
          paddingBottom: "12px",
          transitionProperty: "all",
          transitionDuration: "200ms",
          "&::placeholder": {
            color: "#9CA3AF",
          },
          "&:focus": {
            outline: "none",
            borderColor: "#2BD17E",
            backgroundColor: "#2B2A47",
            boxShadow: "0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -1px rgba(0, 0, 0, 0.06)",
          },
          "&:hover": {
            borderColor: "#314261",
          },
        },

        // ============ BADGE COMPONENTS ============
        ".badge": {
          display: "inline-flex",
          alignItems: "center",
          paddingLeft: "12px",
          paddingRight: "12px",
          paddingTop: "4px",
          paddingBottom: "4px",
          borderRadius: "9999px",
          fontSize: "12px",
          fontWeight: "600",
        },
        ".badge-primary": {
          display: "inline-flex",
          alignItems: "center",
          paddingLeft: "12px",
          paddingRight: "12px",
          paddingTop: "4px",
          paddingBottom: "4px",
          borderRadius: "9999px",
          fontSize: "12px",
          fontWeight: "600",
          backgroundColor: "#2BD17E",
          color: "#ffffff",
        },
        ".badge-error": {
          display: "inline-flex",
          alignItems: "center",
          paddingLeft: "12px",
          paddingRight: "12px",
          paddingTop: "4px",
          paddingBottom: "4px",
          borderRadius: "9999px",
          fontSize: "12px",
          fontWeight: "600",
          backgroundColor: "#EB5757",
          color: "#ffffff",
        },
        ".badge-neutral": {
          display: "inline-flex",
          alignItems: "center",
          paddingLeft: "12px",
          paddingRight: "12px",
          paddingTop: "4px",
          paddingBottom: "4px",
          borderRadius: "9999px",
          fontSize: "12px",
          fontWeight: "600",
          backgroundColor: "#374151",
          color: "#F3F4F6",
        },

        // ============ LAYOUT UTILITIES ============
        ".flex-center": {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
        ".flex-between": {
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        },
        ".flex-col-center": {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        },

        // ============ GRID UTILITIES ============
        ".grid-gutter": {
          display: "grid",
          gap: "24px",
        },
        ".grid-12": {
          display: "grid",
          gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
          gap: "24px",
        },
        ".grid-6": {
          display: "grid",
          gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
          gap: "24px",
        },
        ".grid-4": {
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "24px",
        },
        ".grid-3": {
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "24px",
        },
        ".grid-2": {
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "24px",
        },
        ".grid-1": {
          display: "grid",
          gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
          gap: "24px",
        },
      });
    }),
  ],
};