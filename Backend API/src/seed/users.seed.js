const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { faker } = require("@faker-js/faker");
const User = require("../models/user.model");
const { logInfo, logSuccess, logError, logProgress } = require("./helpers/logger");
const { uploadSeedAsset } = require("./helpers/uploadAssets");

const generateUsers = async (count = 100) => {
  logInfo(`Preparing to seed ${count} Users...`);
  
  const users = [];
  const defaultPassword = await bcrypt.hash("password123", 10);
  
  // We will fetch 1 avatar and 1 cover from Cloudinary if needed, 
  // or rely on Faker for speed since uploading 100 local files to Cloudinary 
  // might take extremely long and hit rate limits.
  // To simulate realistic data, we generate unique data using Faker.

  for (let i = 0; i < count; i++) {
    const isCreator = i < Math.floor(count * 0.3); // 30% are creators
    const isAdmin = i === 0; // 1 admin
    const fullName = faker.person.fullName();
    const username = faker.internet.username().toLowerCase().replace(/[^a-z0-9]/g, '') + i;

    let avatar = {
      public_id: `seed_avatar_${Date.now()}_${i}`,
      url: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=f59e0b&color=ffffff&size=128&bold=true`
    };
    let coverImage = {
      public_id: `seed_cover_${Date.now()}_${i}`,
      url: `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop`
    };

    // Use actual cloudinary helper for a small subset to ensure it works
    // and doesn't hit rate limits, e.g., the first 3 users
    if (i < 3) {
      avatar = await uploadSeedAsset("avatars", "youtube/avatars");
      coverImage = await uploadSeedAsset("covers", "youtube/coverImages");
    }

    const user = {
      username,
      email: `${username}@example.com`,
      fullName,
      password: defaultPassword,
      avatar,
      coverImage: isCreator ? coverImage : undefined,
      isVerified: faker.datatype.boolean(),
      isAdmin,
      channelDescription: isCreator ? faker.lorem.paragraph() : "",
      channelTags: isCreator ? faker.helpers.multiple(faker.word.sample, { count: { min: 2, max: 5 } }) : [],
      socialLinks: isCreator ? {
        x: faker.internet.url(),
        instagram: faker.internet.url(),
        facebook: faker.internet.url(),
        website: faker.internet.url(),
      } : undefined,
      notificationSettings: {
        emailNotification: faker.datatype.boolean(),
        subscriptionActivity: faker.datatype.boolean(),
        commentActivity: faker.datatype.boolean(),
      }
    };
    users.push(user);
    
    if ((i + 1) % 10 === 0) {
      logProgress(`Prepared ${i + 1} / ${count} Users`);
    }
  }

  console.log(); // newline after progress
  
  try {
    logInfo("Inserting users into database using bulkWrite/insertMany...");
    await User.insertMany(users, { ordered: false });
    logSuccess(`${count} Users seeded successfully!`);
  } catch (error) {
    logError("Error seeding users: " + error.message);
    throw error;
  }
};

if (require.main === module) {
  const connectDB = require("../../config/db");
  connectDB().then(() => generateUsers(100)).then(() => process.exit(0));
}

module.exports = generateUsers;
