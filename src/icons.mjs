// Rasterize a pixel bell at build time. Only text ships to Pages.
import { deflateSync, crc32 } from "node:zlib";
const sprite = [
  "................",
  "................",
  "...........ll...",
  "....ggg..lll....",
  "......glld......",
  ".....yggggg.....",
  "....ywwygggd....",
  "....ywyggggd....",
  "....yygggggd....",
  "....ygggggdd....",
  "...ygggggdddd...",
  "...yyyyyyyyyy...",
  ".......dd.......",
  ".......gg.......",
  "................",
  "................",
];
const palette = {
  ".": "24203e",
  y: "ffda7d",
  g: "f5a43e",
  d: "cd5949",
  l: "60dda3",
  w: "fff6dc",
};
function uint(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(tag, data) {
  const body = Buffer.concat([Buffer.from(tag), data]);
  return Buffer.concat([uint(data.length), body, uint(crc32(body))]);
}
export function icon(size) {
  const stride = 1 + size * 3;
  const raw = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const pixel =
        sprite[Math.floor((y * 16) / size)][Math.floor((x * 16) / size)];
      raw.write(palette[pixel], y * stride + 1 + x * 3, 3, "hex");
    }
  const png = Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk(
      "IHDR",
      Buffer.concat([uint(size), uint(size), Buffer.from([8, 2, 0, 0, 0])]),
    ),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return {
    src: "data:image/png;base64," + png.toString("base64"),
    sizes: size + "x" + size,
    type: "image/png",
  };
}
