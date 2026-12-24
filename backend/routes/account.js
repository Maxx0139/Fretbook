const router = require('express').Router();
const { db } = require('../db');

router.get('/me', (req, res) => {
  const id = req.userId, u = db.prepare('SELECT * FROM users WHERE id=?').get(id);
  if (!u) return res.status(401).json({ error: 'Please sign up again.' });
  const songs = db.prepare('SELECT * FROM songs WHERE user_id=? ORDER BY id DESC').all(id).map(s => ({
    id: String(s.id), name: s.name, learned: !!s.learned, at: s.played,
    notes: db.prepare('SELECT text AS t, created AS d FROM notes WHERE song_id=? ORDER BY id DESC').all(s.id) }));
  const log = Object.fromEntries(db.prepare('SELECT day, seconds FROM practice WHERE user_id=?').all(id).map(r => [r.day, r.seconds]));
  res.json({ profile: JSON.parse(u.profile), set: JSON.parse(u.settings), songs, log });
});
for (const [route, column] of [['profile', 'profile'], ['settings', 'settings']])
  router.put('/' + route, (req, res) => {
    db.prepare(`UPDATE users SET ${column}=? WHERE id=?`).run(JSON.stringify(req.body), req.userId);
    res.json({});
  });
router.post('/practice', (req, res) => {
  const { day, seconds } = req.body;
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || !(seconds > 0 && seconds <= 60)) return res.sendStatus(400);
  db.prepare('INSERT INTO practice VALUES(?,?,?) ON CONFLICT(user_id,day) DO UPDATE SET seconds=seconds+excluded.seconds').run(req.userId, day, Math.round(seconds));
  res.json({});
});
module.exports = router;
