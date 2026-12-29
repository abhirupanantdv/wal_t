import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const builtHtmlPath = path.resolve(__dirname, "../app_ui/public/spa/index.html");
const wwwDir = path.resolve(__dirname, "../app_ui/www");
fs.mkdirSync(wwwDir, { recursive: true });

let html = fs.readFileSync(builtHtmlPath, "utf8");
const csrfScript = `<script>window.csrf_token = "{{ frappe.session.csrf_token }}";</script>`;
html = html.replace("</head>", `  ${csrfScript}\n  </head>`);

fs.writeFileSync(path.join(wwwDir, "app_ui.html"), html, "utf8");
fs.writeFileSync(
  path.join(wwwDir, "app_ui.py"),
  `import frappe\n\nno_cache = 1\n\ndef get_context(context):\n\tcontext.no_cache = 1\n`,
  "utf8"
);
console.log("Synced www/app_ui.html and www/app_ui.py");
