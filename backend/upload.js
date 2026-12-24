const multer = require('multer');
const { uploads } = require('./db');
module.exports = types => multer({ dest: uploads, limits: { fileSize: 25e6 }, fileFilter: (req, f, cb) => cb(null, types.test(f.mimetype)) });
