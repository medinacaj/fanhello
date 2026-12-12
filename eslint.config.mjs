import tseslint from 'typescript-eslint';
export default [
 {ignores:['**/.next/**','**/generated/**','**/dist/**']},
 {files:['**/*.{ts,tsx}'],languageOptions:{parser:tseslint.parser},plugins:{'@typescript-eslint':tseslint.plugin},
  rules:{'@typescript-eslint/no-explicit-any':'error','@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_'}]}}
];
