import { readFileSync, writeFileSync } from "node:fs";

const sizes = [16, 32, 48, 256];

const images = sizes.map((size) => {
    const file = `favicon/${size}.png`;
    const data = readFileSync(file);
    if (data.readUInt32BE(16) !== size || data.readUInt32BE(20) !== size) {
        throw new Error(`${file} が ${size}×${size} ではありません`);
    }
    if (data[24] !== 8 || data[25] !== 6) {
        throw new Error(`${file} を 8bit・透過あり（RGBA）の PNG で書き出してください`);
    }
    return { size, data };
});

const header = Buffer.alloc(6 + 16 * images.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);

let offset = header.length;
images.forEach(({ size, data }, i) => {
    const p = 6 + 16 * i;
    header.writeUInt8(size % 256, p);
    header.writeUInt8(size % 256, p + 1);
    header.writeUInt16LE(1, p + 4);
    header.writeUInt16LE(32, p + 6);
    header.writeUInt32LE(data.length, p + 8);
    header.writeUInt32LE(offset, p + 12);
    offset += data.length;
});

writeFileSync("app/favicon.ico", Buffer.concat([header, ...images.map((i) => i.data)]));
console.log("app/favicon.ico を作成しました");