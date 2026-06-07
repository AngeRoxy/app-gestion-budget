import daisyui from "daisyui";
 
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        budgetTheme: {
          "primary":         "#1D4ED8",
          "primary-content": "#ffffff",
          "secondary":       "#FACC15",
          "accent":          "#FACC15",
          "accent-content":  "#1D4ED8",
          "neutral":         "#1e293b",
          "base-100":        "#f0f4ff",
          "base-200":        "#e2e8f0",
          "base-300":        "#cbd5e1",
          "info":            "#3b82f6",
          "success":         "#22c55e",
          "warning":         "#f59e0b",
          "error":           "#ef4444",
        },
      },
    ],
    defaultTheme: "budgetTheme",
  },
};