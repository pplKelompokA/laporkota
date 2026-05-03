const bcrypt = require('bcrypt');

const plain = 'Admin@1234'; // ganti jika password berbeda
const rounds = 10;

(async () => {
  const hash = await bcrypt.hash(plain, rounds);
  console.log('HASH:', hash);
  console.log('LENGTH:', hash.length);
})();