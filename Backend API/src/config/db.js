const mongoose = require("mongoose");
const appConfig = require("./appConfig");
const logger = require("../utils/logger");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(appConfig.mongoURI);
    logger.info(`Mongodb connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`Error connecting to Mongodb: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
