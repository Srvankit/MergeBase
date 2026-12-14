import { defineConfig, globalIgnores } from "eslint/config";
import next from "@next/eslint-plugin-next";
import tseslint from "typescript-eslint";
import hooks from "eslint-plugin-react-hooks";
export default defineConfig([
  globalIgnores([".next/**", "next-env.d.ts", "out/**"]),
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { "@next/next": next, "react-hooks": hooks },
    rules: {
      ...next.configs.recommended.rules,
      ...next.configs["core-web-vitals"].rules,
      ...hooks.configs.recommended.rules,
      "no-restricted-syntax": [
        "error",
        {
          selector:
            'JSXOpeningElement[name.name="img"]:not(:has(> JSXAttribute[name.name="alt"]))',
          message: "Provide alt text or an empty alt for decorative images.",
        },
        {
          selector:
            'JSXOpeningElement[name.name="html"]:not(:has(> JSXAttribute[name.name="lang"]))',
          message: "Specify the document language.",
        },
        {
          selector:
            'JSXOpeningElement[name.name=/^(div|span)$/] > JSXAttribute[name.name="onClick"]',
          message:
            "Use a native keyboard-accessible control for click actions.",
        },
        {
          selector: "JSXAttribute[name.name=/^(class|for)$/]",
          message: "Use React className or htmlFor in JSX.",
        },
      ],
    },
  },
]);
