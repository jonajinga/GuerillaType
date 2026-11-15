/* Bytes for the account (sync/engine.js, sync/keep.js).

   Everything travels gzipped: a profile, a list of word lists or a text
   is mostly repetitive JSON and shrinks to about a fifth, which is what
   keeps an account small on the free tier. A browser without
   CompressionStream sends plain JSON instead, and every reader tells the
   two apart by the gzip magic number, so old and new browsers can share
   an account. */

export async function pack(text) {
  if (typeof CompressionStream !== "function") return new TextEncoder().encode(text);
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function unpack(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
    if (typeof DecompressionStream !== "function") throw new Error("this browser cannot read a compressed sync blob");
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).text();
  }
  return new TextDecoder().decode(bytes);
}

export const isGzip = (body) => !!body && body[0] === 0x1f && body[1] === 0x8b;
