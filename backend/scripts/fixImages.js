require('dotenv').config();
const mongoose = require('mongoose');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  // runs on the raw collection so it skips validation
  const r = await mongoose.connection.collection('listings').updateMany(
    { $or: [{ imageUrl: { $exists: false } }, { imageUrl: '' }] },
    { $set: { imageUrl: 'https://picsum.photos/400/300' } }
  );
  console.log(`Updated ${r.modifiedCount} listings`);
  await mongoose.disconnect();
})();