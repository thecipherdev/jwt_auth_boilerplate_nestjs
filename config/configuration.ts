export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  database: {
    url: process.env.DATABASE_URL
  },
  auth: {
    saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '10', 10),
    jwtSecret: process.env.JWT_SECRET,
    jwtExpireIn: process.env.JWT_EXPIRE_IN ?? '15m',
    refreshJwtSecret: process.env.REFRESH_JWT_SECRET,
    refreshJWTExpireIn: process.env.REFRESH_JWT_EXPIRE_IN,
  },
})
