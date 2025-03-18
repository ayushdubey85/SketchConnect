import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.config({
    extends:["next/core-web-vitals", "next/typescript"] ,
  rules:{
    indent: ["error", 2],
      // Always require semicolons at the end of statements (change "always" to "never" if desired)
      semi: ["error", "always"],
  }}),
  ];

export default eslintConfig;
