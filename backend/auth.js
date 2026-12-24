const router = require('express').Router();
const bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken');
const { db } = require('./db');
const SECRET = process.env.JWT_SECRET || require('crypto').randomBytes(32).toString('hex');
const token = id => ({ token: jwt.sign({ id }, SECRET, { expiresIn: '7d' }) });

router.post('/signup', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase(), password = String(req.body.password || '');
  if (!/.+@.+\..+/.test(email) || password.length < 8) return res.status(400).json({ error: 'Enter an email and a password of 8+ characters.' });
  const hash = await bcrypt.hash(password, 12);
  try {
    res.json(token(Number(db.prepare('INSERT INTO users(email,hash) VALUES(?,?)').run(email, hash).lastInsertRowid)));
  } catch { res.status(409).json({ error: 'That email already has an account.' }); }
});
router.post('/login', async (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(String(req.body.email || '').trim().toLowerCase());
  if (!u || !(await bcrypt.compare(String(req.body.password || ''), u.hash))) return res.status(401).json({ error: 'Email or password doesn’t match.' });
  res.json(token(u.id));
});
function requireUser(req, res, next) {
  try { req.userId = jwt.verify((req.headers.authorization || '').slice(7), SECRET).id; next(); }
  catch { res.status(401).json({ error: 'Please log in again.' }); }
}
module.exports = { router, requireUser };
