// Runs without a database: npm test
const test = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const Listing = require('../src/models/Listing');
const User = require('../src/models/User');

const base = () => ({
  title: 'Calculator', price: 235, category: 'electronics', condition: 'good',
  phone: '01012345678', images: ['/uploads/a.jpg'], seller: new mongoose.Types.ObjectId(),
});

test('a valid listing passes and imageUrl follows the cover photo', async () => {
  const l = new Listing({ ...base(), images: ['/uploads/a.jpg', '/uploads/b.jpg'] });
  await l.validate();
  assert.strictEqual(l.imageUrl, '/uploads/a.jpg');
});

test('phone is required for new listings', () => {
  const data = base(); delete data.phone;
  const err = new Listing(data).validateSync();
  assert.ok(err.errors.phone);
});

test('phone numbers are normalised and validated', () => {
  assert.strictEqual(new Listing({ ...base(), phone: '010 1234-5678' }).phone, '01012345678');
  assert.strictEqual(new Listing({ ...base(), phone: '0020 10 1234 5678' }).phone, '+201012345678');
  assert.ok(new Listing({ ...base(), phone: '12345' }).validateSync().errors.phone);
  assert.ok(new Listing({ ...base(), phone: 'abc' }).validateSync().errors.phone);
  assert.ifError(new Listing({ ...base(), phone: '+441234567890' }).validateSync());
});

test('maximum of 5 images', async () => {
  const six = Array.from({ length: 6 }, (_, i) => `/uploads/${i}.jpg`);
  await assert.rejects(new Listing({ ...base(), images: six }).validate(), /at most 5/);
  const five = six.slice(0, 5);
  await new Listing({ ...base(), images: five }).validate();
});

test('a new listing needs at least one image', async () => {
  await assert.rejects(new Listing({ ...base(), images: [] }).validate(), /At least one photo/);
});

test('old API shape with imageUrl still works', async () => {
  const data = base(); delete data.images; data.imageUrl = 'https://example.com/x.png';
  const l = new Listing(data); await l.validate();
  assert.deepStrictEqual([...l.images], ['https://example.com/x.png']);
});

test('image links must be http(s) or /uploads', () => {
  assert.ok(new Listing({ ...base(), images: ['javascript:alert(1)'] }).validateSync());
});

test('old listings without a phone can still be saved (not new)', () => {
  const l = new Listing(base()); l.isNew = false; l.phone = undefined;
  assert.ifError(l.validateSync());
});

test('password needs a letter and a number', () => {
  const u = (password) => new User({ name: 'A', email: 'a@b.co', password }).validateSync();
  assert.ok(u('abcdefgh').errors.password);
  assert.ok(u('12345678').errors.password);
  assert.ok(u('short1').errors.password);
  assert.ifError(u('abcdefg1'));
});
