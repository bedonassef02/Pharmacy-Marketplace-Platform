import * as Joi from 'joi';

export const configValidationSchema = Joi.object({
    NODE_ENV: Joi.string()
        .valid('development', 'production', 'test', 'provision')
        .default('development'),
    PORT: Joi.number().default(3000),
    API_PREFIX: Joi.string().default('api/v1'),
    DATABASE_URL: Joi.string().required(),
    JWT_ACCESS_SECRET: Joi.string().required(),
    JWT_ACCESS_EXPIRATION: Joi.string().required(),
    JWT_REFRESH_SECRET: Joi.string().required(),
    JWT_REFRESH_EXPIRATION: Joi.string().required(),
    REDIS_HOST: Joi.string().required(),
    REDIS_PORT: Joi.number().required(),
    REDIS_PASSWORD: Joi.string().allow('').optional(),
    S3_ENDPOINT: Joi.string().required(),
    S3_ACCESS_KEY: Joi.string().required(),
    S3_SECRET_KEY: Joi.string().required(),
    S3_BUCKET: Joi.string().required(),
    S3_REGION: Joi.string().required(),
    S3_FORCE_PATH_STYLE: Joi.boolean().default(true),
    FCM_PROJECT_ID: Joi.string().allow('').optional(),
    FCM_PRIVATE_KEY: Joi.string().allow('').optional(),
    FCM_CLIENT_EMAIL: Joi.string().allow('').optional(),
    BROADCAST_INITIAL_RADIUS_KM: Joi.number().default(2),
    BROADCAST_MAX_RADIUS_KM: Joi.number().default(10),
    BROADCAST_TIMEOUT_MINUTES: Joi.number().default(5),
    BROADCAST_MAX_EXPANSIONS: Joi.number().default(3),
    THROTTLE_TTL: Joi.number().default(60),
    THROTTLE_LIMIT: Joi.number().default(10),
    CORS_ORIGIN: Joi.string().default('*'),
    MAX_FILE_SIZE_MB: Joi.number().default(10),
});
