export function parseOriginList(value) {
    if (!value)
        return [];
    return value
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);
}
export function isOriginAllowed(origin, allowedOrigins) {
    if (!origin)
        return false;
    return allowedOrigins.some((candidate) => {
        if (candidate === origin)
            return true;
        if (candidate === "*")
            return true;
        if (!candidate.startsWith("*."))
            return false;
        const suffix = candidate.slice(1);
        return origin.endsWith(suffix);
    });
}
//# sourceMappingURL=origin.js.map