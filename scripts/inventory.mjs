import fs from "node:fs";
import ts from "typescript";

const routes = [];
const files = fs.readdirSync("src/routes").filter(name => name.endsWith(".ts")).sort();
for (const file of files) {
  const path = "src/routes/" + file;
  const source = ts.createSourceFile(path, fs.readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
  function visit(node) {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const method = node.expression.name.text;
      const router = node.expression.expression.getText(source);
      const first = node.arguments[0];
      if (["get", "post", "patch", "put", "delete"].includes(method) &&
          router.endsWith("Router") && first && ts.isStringLiteral(first)) {
        const prefix = file === "auth.routes.ts" ? "/api/auth" :
          file === "health.routes.ts" ? "/api/health" : "/api";
        routes.push([method.toUpperCase(), prefix + (first.text === "/" ? "" : first.text), path]);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
const schema = fs.readFileSync("prisma/schema.prisma", "utf8");
const models = [...schema.matchAll(/^model (\w+)\s*\{/gm)].map(match => match[1]);
const migrations = fs.readdirSync("prisma/migrations", { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
const scripts = JSON.parse(fs.readFileSync("package.json", "utf8")).scripts;
console.log(JSON.stringify({ scripts, models, migrations, routes }, null, 2));
