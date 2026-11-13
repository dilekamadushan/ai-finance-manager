import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import stylistic from "@stylistic/eslint-plugin";

// Function names must start with a verb (CLAUDE.md).
const FUNCTION_VERBS = [
  "add",
  "apply",
  "archive",
  "assert",
  "attach",
  "build",
  "calculate",
  "check",
  "claim",
  "clear",
  "close",
  "compute",
  "convert",
  "count",
  "create",
  "decode",
  "encode",
  "delete",
  "draft",
  "ensure",
  "fetch",
  "find",
  "format",
  "get",
  "handle",
  "has",
  "hash",
  "insert",
  "is",
  "limit",
  "list",
  "load",
  "log",
  "map",
  "mark",
  "multiply",
  "normalize",
  "parse",
  "post",
  "prepare",
  "read",
  "record",
  "release",
  "remove",
  "render",
  "request",
  "require",
  "reset",
  "resolve",
  "reverse",
  "run",
  "save",
  "select",
  "send",
  "set",
  "should",
  "start",
  "stop",
  "submit",
  "sum",
  "summarize",
  "toggle",
  "update",
  "use",
  "validate",
  "write",
  "merge",
  "mock",
];

// Only functions we declare (arrow or function expressions, function declarations); PascalCase components are exempt.
const VERB_NAME = `/^(${FUNCTION_VERBS.join("|")})([A-Z0-9]|$)|^[A-Z]/`;
const VERB_NAME_RULES = [
  {
    selector: `VariableDeclarator[init.type=/FunctionExpression$/][id.name!=${VERB_NAME}]`,
    message: "Function names start with a verb (see FUNCTION_VERBS in eslint.config.mjs).",
  },
  {
    selector: `FunctionDeclaration[id.name!=${VERB_NAME}]`,
    message: "Function names start with a verb (see FUNCTION_VERBS in eslint.config.mjs).",
  },
];

// The web app adopts these conventions when it is wired to the API; until then it keeps the base rules.
const STRICT_FILES = ["apps/accounting-api/**/*.ts", "packages/**/*.ts"];

const NESTED_FUNCTION_RULE = {
  selector: ":function VariableDeclarator[init.type=/FunctionExpression$/]",
  message: "Define this function at module scope instead of inside another function.",
};

const INLINE_TYPE_RULES = [
  { selector: "TSTypeAliasDeclaration", message: "Types live in a types.ts next to the code." },
  { selector: "TSInterfaceDeclaration", message: "Types live in a types.ts next to the code." },
];

export default tseslint.config(
  {
    ignores: ["**/dist/**", "**/node_modules/**", "**/coverage/**", "**/public/mockServiceWorker.js", "**/*.mjs"],
  },
  ...tseslint.configs.recommended,
  {
    files: ["apps/web/**/*.{ts,tsx}"],
    ...reactHooks.configs.flat.recommended,
  },
  eslintConfigPrettier,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "max-params": ["error", 3],
      "no-restricted-syntax": ["error", NESTED_FUNCTION_RULE],
    },
  },
  {
    files: STRICT_FILES,
    plugins: { "@stylistic": stylistic },
    rules: {
      // Blank lines separate the steps of a function: after declarations, around blocks, before return.
      "@stylistic/padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "*", next: "return" },
        { blankLine: "always", prev: ["const", "let"], next: "*" },
        { blankLine: "always", prev: "*", next: ["const", "let"] },
        { blankLine: "any", prev: ["const", "let"], next: ["const", "let"] },
        { blankLine: "always", prev: "*", next: "if" },
        { blankLine: "always", prev: "if", next: "*" },
        { blankLine: "always", prev: "*", next: ["block-like", "multiline-expression"] },
        { blankLine: "always", prev: ["block-like", "multiline-expression"], next: "*" },
      ],
      // Braces whenever an if/else body does not fit on the same line.
      curly: ["error", "multi-line"],
      "no-nested-ternary": "error",
      "@typescript-eslint/no-magic-numbers": [
        "error",
        {
          ignore: [-1, 0, 1, 2],
          ignoreArrayIndexes: true,
          ignoreDefaultValues: true,
          ignoreEnums: true,
          ignoreNumericLiteralTypes: true,
          ignoreTypeIndexes: true,
        },
      ],
      "no-restricted-syntax": ["error", NESTED_FUNCTION_RULE, ...VERB_NAME_RULES, ...INLINE_TYPE_RULES],
    },
  },
  {
    files: ["apps/accounting-api/**/types.ts", "packages/**/types.ts"],
    rules: { "no-restricted-syntax": ["error", NESTED_FUNCTION_RULE, ...VERB_NAME_RULES] },
  },
  {
    // Named values belong here; demo data, tests and tool config are allowed literal numbers.
    files: ["**/constants.ts", "**/mocks/**", "**/tests/**", "**/*.config.ts", "**/migrations/**"],
    rules: { "@typescript-eslint/no-magic-numbers": "off" },
  }
);
