// 公開前に node tools/startup-sizes.cjs を実行。--check は変更を加えず整合性を調べる。
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const root = path.join(__dirname, "..");
const read = name => fs.readFileSync(path.join(root, name));
const file = path.join(root, "index.html");
const original = read("index.html").toString("utf8");
const sizes = { "index.html": 0 };
const manifest = /(<script id="startupSizes" type="application\/json">)[\s\S]*?(<\/script>)/;
if (!manifest.test(original)) throw Error("Missing startupSizes");

// 変更ファイルだけキャッシュを更新できるように、スクリプトとCSSのURLに内容の識別子を付ける。
let html = original.replace(/(src|href)="((?:js|css)\/[\w.-]+\.(?:js|css))(?:\?v=[a-f0-9]+)?"/g,
  (_, attr, name) => {
    const data = read(name);
    sizes[name] = data.length;
    if (name.endsWith(".css")) {
      for (const [, url] of data.toString("utf8").matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
        const asset = path.posix.join(path.posix.dirname(name), url);
        sizes[asset] = read(asset).length;
      }
    }
    const version = createHash("sha256").update(data).digest("hex").slice(0, 12);
    return attr + '="' + name + '?v=' + version + '"';
  });
for (const [, name] of html.matchAll(/<img\b[^>]*data-src="([^"]+)"/g)) sizes[name] = read(name).length;

// HTML本体に含まれるサイズ欄も合計に含め、桁数が確定するまで再計算する。
do {
  sizes["index.html"] = Buffer.byteLength(html);
  html = html.replace(manifest, (_, begin, end) => begin + JSON.stringify(sizes) + end);
} while (sizes["index.html"] !== Buffer.byteLength(html));
if (process.argv.includes("--check")) {
  if (html !== original) throw Error("Run node tools/startup-sizes.cjs to update index.html");
} else if (html !== original) {
  fs.writeFileSync(file, html);
}
console.log(Object.keys(sizes).length + " files, " + Object.values(sizes).reduce((a, b) => a + b, 0) + " bytes");
