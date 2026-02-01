// eslint.config.js

const nextPlugin = require("@next/eslint-plugin-next");

/** @type {import('eslint').Linter.FlatConfig[]} */
module.exports = [
  // This part includes all the default Next.js rules
  {
    plugins: {
      "@next/next": nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
    },
  },

  // ✅ ADD THIS OBJECT TO THE ARRAY.
  // This tells the new version of ESLint to ignore these files and folders.
  {
    ignores: [
      ".next/",
      "node_modules/",
      "src/lib/types/database.types.ts",
      "src/lib/database.types.ts", // Also ignore the duplicate if it exists
    ],
  },
];