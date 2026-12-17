// ESLint: أخطاء حقيقية بس (مش أسلوب؛ الأسلوب شغل prettier).
import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["dist/**", "node_modules/**", "src/design/icons.js"] },
  js.configs.recommended,
  { files: ["src/**/*.js"], languageOptions: { sourceType: "module", globals: { ...globals.browser } } },
  { files: ["src/sw.js"], languageOptions: { globals: { ...globals.serviceworker, __PRECACHE__: "readonly" } } },
  {
    files: ["scripts/**/*.mjs", "tests/**/*.mjs"],
    languageOptions: { sourceType: "module", globals: { ...globals.node } }
  },
  {
    files: ["tests/**/*.cjs"],
    languageOptions: { sourceType: "commonjs", globals: { ...globals.node } }
  },
  {
    rules: {
      "no-unused-vars": ["error", { args: "none", caughtErrors: "none" }],
      "no-empty": ["error", { allowEmptyCatch: true }]
    }
  }
];
