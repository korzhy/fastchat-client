export declare function generateGuestToken(): string;
export declare function hashGuestToken(token: string): Promise<string>;
/**
 * Constant-time string comparison to avoid leaking secrets via timing.
 * Returns false immediately on length mismatch (length itself is not secret here).
 */
export declare function safeEqual(a: string, b: string): boolean;
//# sourceMappingURL=crypto.d.ts.map