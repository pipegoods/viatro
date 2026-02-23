/** @type {import("prettier").Config} */
const config = {
  semi: true,
  singleQuote: false,
  tabWidth: 2,
  trailingComma: "es5",
  printWidth: 80,
  plugins: ["prettier-plugin-tailwindcss"],
  // Tailwind v4: el plugin ordena las clases según el orden recomendado
  tailwindStylesheet: "./app/globals.css",
};

export default config;
