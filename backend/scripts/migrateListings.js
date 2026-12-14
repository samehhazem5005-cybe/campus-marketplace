require('dotenv').config();
const mongoose = require('mongoose');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const col = mongoose.connection.collection('listings');
  const r = await col.updateMany(
    { imageUrl: { $exists: true, $ne: '' }, $or: [{ images: { $exists: false } }, { images: { $size: 0 } }] },
    [{ $set: { images: ['$imageUrl'] } }]
  );
  console.log(`Migrated ${r.modifiedCount} listings to the images array`);
  await mongoose.disconnect();
})();
