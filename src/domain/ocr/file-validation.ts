const types = { png: "image/png", jpeg: "image/jpeg", jpg: "image/jpeg" } as const;
export const MAX_FILE_BYTES = 8 * 1024 * 1024;
const jpegSizeMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

function pngDimensions(view: DataView) {
  if (view.byteLength < 33 || view.getUint32(8) !== 13 || view.getUint32(12) !== 0x49484452) return;
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

function jpegDimensions(view: DataView) {
  let offset = 2;
  while (offset < view.byteLength && view.getUint8(offset) === 0xff) {
    do { offset += 1; } while (offset < view.byteLength && view.getUint8(offset) === 0xff);
    if (offset + 3 > view.byteLength) return;
    const marker = view.getUint8(offset);
    offset += 1;
    if (marker === 0xda || marker === 0xd9) return;
    const length = view.getUint16(offset);
    if (length < 2 || offset + length > view.byteLength) return;
    if (jpegSizeMarkers.has(marker)) {
      if (length < 8) return;
      return { height: view.getUint16(offset + 3), width: view.getUint16(offset + 5) };
    }
    offset += length;
  }
}

export async function validatePayslipFile(file: Pick<File, "name" | "size" | "type" | "slice">) {
  const extension = file.name.split(".").at(-1)?.toLowerCase() ?? "";
  const type = Object.hasOwn(types, extension) ? types[extension as keyof typeof types] : undefined;
  if (!file.name.includes(".") || !type || (file.type && file.type !== type)) return "Choose a PNG, JPG or JPEG image.";
  if (file.size === 0) return "This image is empty.";
  if (file.size > MAX_FILE_BYTES) return "Choose an image up to 8 MB.";

  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const signature = type === "image/png" ? [137, 80, 78, 71, 13, 10, 26, 10] : [255, 216, 255];
  if (!signature.every((byte, index) => header[index] === byte)) return "The file contents do not match its image format.";
  const bytes = new DataView(await file.slice(0, type === "image/png" ? 33 : file.size).arrayBuffer());
  const dimensions = type === "image/png" ? pngDimensions(bytes) : jpegDimensions(bytes);
  if (!dimensions?.width || !dimensions.height) return "The image header is incomplete or unsupported.";
  if (dimensions.width * dimensions.height > 16_000_000 || Math.max(dimensions.width, dimensions.height) > 8192) {
    return "Choose an image of at most 16 megapixels with both sides at most 8,192 pixels.";
  }
}
