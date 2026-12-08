// 打包 Chrome 擴充元件，產生上傳到 Chrome 線上應用程式商店用的 zip：
//   npm run pack:extension  →  build/moji-extension-<版本>.zip
// 會拿掉 manifest.json 的 "key"（只給本機未封裝版固定 ID 用，商店不接受）。
// zip 用 Node 內建的 zlib 自己寫，不另外裝套件（zlib.crc32 需要 Node 22 以上）。
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";

const root = join(import.meta.dirname, "..");
const srcDir = join(root, "extension");
const outDir = join(root, "build");

/** extension/ 底下所有檔案（略過點開頭的隱藏檔，例如 .DS_Store） */
function listFiles(dir) {
  return readdirSync(dir)
    .filter((name) => !name.startsWith("."))
    .flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? listFiles(path) : [path];
    });
}

const manifest = JSON.parse(readFileSync(join(srcDir, "manifest.json"), "utf8"));
delete manifest.key;

// 預設網址必須是正式站，免得把本機開發的設定送上商店
const config = readFileSync(join(srcDir, "config.js"), "utf8");
if (!config.includes('DEFAULT_BASE_URL = "https://moji.chouboyu.com"')) {
  console.error("extension/config.js 的 DEFAULT_BASE_URL 不是正式站網址，停止打包。");
  process.exit(1);
}

const entries = listFiles(srcDir)
  .map((path) => {
    const name = relative(srcDir, path).split(sep).join("/");
    const data =
      name === "manifest.json" ? Buffer.from(JSON.stringify(manifest, null, 2) + "\n") : readFileSync(path);
    return { name, data };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

// --- 最小的 zip 寫入（deflate 壓縮、不分割、檔名 UTF-8） ---
const DOS_TIME = 0; // 00:00:00
const DOS_DATE = (2020 - 1980) << 9 | 1 << 5 | 1; // 固定日期，同樣內容打出來的 zip 完全一樣
const locals = [];
const centrals = [];
let offset = 0;
for (const { name, data } of entries) {
  const nameBuf = Buffer.from(name, "utf8");
  const compressed = deflateRawSync(data, { level: 9 });
  const crc = crc32(data);

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4); // version needed
  local.writeUInt16LE(0x0800, 6); // flags: UTF-8 檔名
  local.writeUInt16LE(8, 8); // deflate
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(compressed.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  local.writeUInt16LE(0, 28);
  locals.push(local, nameBuf, compressed);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4); // version made by
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(8, 10);
  central.writeUInt16LE(DOS_TIME, 12);
  central.writeUInt16LE(DOS_DATE, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(compressed.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(nameBuf.length, 28);
  central.writeUInt32LE(offset, 42); // 其餘欄位（extra、comment、屬性）都是 0
  centrals.push(central, nameBuf);

  offset += local.length + nameBuf.length + compressed.length;
}
const centralSize = centrals.reduce((n, b) => n + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(entries.length, 8);
end.writeUInt16LE(entries.length, 10);
end.writeUInt32LE(centralSize, 12);
end.writeUInt32LE(offset, 16);

mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `moji-extension-${manifest.version}.zip`);
writeFileSync(outFile, Buffer.concat([...locals, ...centrals, end]));

console.log(`已產生 ${relative(root, outFile)}（${entries.length} 個檔案，已拿掉 "key"）`);
for (const { name, data } of entries) console.log(`  ${name}  ${data.length} B`);
