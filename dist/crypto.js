export function generateGuestToken() {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return base64UrlEncode(bytes);
}
export async function hashGuestToken(token) {
    const encoded = new TextEncoder().encode(token);
    const digest = await crypto.subtle.digest("SHA-256", encoded);
    return base64UrlEncode(new Uint8Array(digest));
}
/**
 * Constant-time string comparison to avoid leaking secrets via timing.
 * Returns false immediately on length mismatch (length itself is not secret here).
 */
export function safeEqual(a, b) {
    const aBytes = new TextEncoder().encode(a);
    const bBytes = new TextEncoder().encode(b);
    if (aBytes.length !== bBytes.length)
        return false;
    let result = 0;
    for (let i = 0; i < aBytes.length; i += 1) {
        result |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
    }
    return result === 0;
}
function base64UrlEncode(bytes) {
    let binary = "";
    for (const byte of bytes) {
        binary += String.fromCharCode(byte);
    }
    return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
//# sourceMappingURL=crypto.js.map