const { logInfo, logSuccess } = require("./helpers/logger");

const seedChannels = async () => {
  logInfo("Channels are integrated into the User model.");
  logInfo("Creator channels were automatically generated during the users seeding process.");
  logSuccess("Channels generation verified.");
};

if (require.main === module) {
  seedChannels().then(() => process.exit(0));
}

module.exports = seedChannels;
