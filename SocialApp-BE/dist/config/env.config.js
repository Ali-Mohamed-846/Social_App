import dotenv from "dotenv";
dotenv.config({ path: [`src/.env.${process.env.NODE_ENV}`] });
const envConfig = {
    port: process.env.PORT || 3000,
    database: {
        url: process.env.DB_URL ?? 'mongodb://localhost:27017/social_app_db'
    },
    encryption: {
        key: process.env.ENCRYPTION_KEY ?? "7f3a9c2e81d64b05f2a7e93c4d8b1a60e5f9472c3a1d8e6b9f0c5a27d4e8136b",
        iV: process.env.IV_LENGTH ?? "16"
    },
    jwt: {
        user: {
            access_token_secret: process.env.USER_ACCESS_TOKEN_SECRET ?? " ACCESS_TOKEN_SECRET is required",
            access_token_expires_in: process.env.USER_ACCESS_TOKEN_EXPIRES_IN ?? "ACCESS_TOKEN_EXPIRES_IN is required",
            refresh_token_secret: process.env.USER_REFRESH_TOKEN_SECRET ?? " REFRESH_TOKEN_SECRET is required",
            refresh_token_expires_in: process.env.USER_REFRESH_TOKEN_EXPIRES_IN ?? "REFRESH_TOKEN_EXPIRES_IN is required",
        },
        admin: {
            access_token_secret: process.env.ADMIN_ACCESS_TOKEN_SECRET,
            access_token_expires_in: process.env.ADMIN_ACCESS_TOKEN_EXPIRES_IN,
            refresh_token_secret: process.env.ADMIN_REFRESH_TOKEN_SECRET,
            refresh_token_expires_in: process.env.ADMIN_REFRESH_TOKEN_EXPIRES_IN,
        }
    },
    GCP: {
        client_id: process.env.GCP_CLIENT_ID
    },
    redis: {
        url: process.env.REDIS_CLOUD_URL
    }, email: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
    s3bucket: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? '',
        bucketName: process.env.AWS_BUCKET_NAME ?? '',
        bucketRegion: process.env.AWS_REGION ?? ''
    }
};
export default envConfig;
