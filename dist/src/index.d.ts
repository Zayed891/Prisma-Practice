import 'dotenv/config';
declare global {
    namespace Express {
        interface Request {
            id?: string | number;
        }
    }
}
//# sourceMappingURL=index.d.ts.map