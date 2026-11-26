export declare class ApiError extends Error {
    status: number;
    constructor(status: number, message: string);
}
export declare function post<T>(url: string, data?: object, credentials?: RequestCredentials): Promise<T>;
export declare function liveFeed(api: string, getTicket: () => Promise<{
    ticket: string;
}>, onChange: () => void): () => void;
export declare function issueKey(): `${string}-${string}-${string}-${string}-${string}`;
export declare function seen(id: string | null | undefined, boundary: string | null | undefined): boolean;
