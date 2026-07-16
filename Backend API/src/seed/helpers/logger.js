const logInfo = (msg) => console.log(`\x1b[36m[INFO]\x1b[0m ${msg}`);
const logSuccess = (msg) => console.log(`\x1b[32m[SUCCESS]\x1b[0m ${msg}`);
const logError = (msg) => console.error(`\x1b[31m[ERROR]\x1b[0m ${msg}`);
const logProgress = (msg) => process.stdout.write(`\r\x1b[33m[PROGRESS]\x1b[0m ${msg}`);

module.exports = { logInfo, logSuccess, logError, logProgress };
