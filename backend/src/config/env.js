const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV,
  port: Number(process.env.PORT),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN,
  dbPath: path.resolve(__dirname, '../..', process.env.DB_PATH),
  corsOrigin: process.env.CORS_ORIGIN,
};

module.exports = env;
