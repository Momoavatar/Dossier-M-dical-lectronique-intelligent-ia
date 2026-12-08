
export interface Audit {
    id: string;
    level: string;
    message: string;
    context: string;
    userId: number;
    ipAddress: string;
    duration: number;
    browser: string;
    createdAt: string;
}
