const router = require('express').Router();
const { db, uploads } = require('../db');
const upload = require('../upload')(/^(audio|video)\//);
const name = "substr(u.email, 1, instr(u.email,'@')-1)";

router.get('/', (req, res) => res.json(db.prepare('SELECT * FROM posts ORDER BY id DESC').all().map(p => ({
  id: String(p.id), title: p.title, body: p.body, tags: JSON.parse(p.tags), mine: p.user_id === req.userId, hasClip: !!p.file,
  replies: db.prepare(`SELECT r.text AS t, ${name} AS "by" FROM replies r JOIN users u ON u.id=r.user_id WHERE post_id=? ORDER BY r.id`).all(p.id) }))));
router.post('/', upload.single('clip'), (req, res) => {
  const { title, body = '', tags = '' } = req.body;
  if (!title) return res.status(400).json({ error: 'Add a title first.' });
  db.prepare('INSERT INTO posts(user_id,title,body,tags,file,mime) VALUES(?,?,?,?,?,?)').run(req.userId, title, body,
    JSON.stringify(tags.split(',').map(t => t.trim()).filter(Boolean)), req.file?.filename ?? null, req.file?.mimetype ?? null);
  res.json({});
});
router.post('/:id/replies', (req, res) => {
  if (!db.prepare('SELECT 1 FROM posts WHERE id=?').get(req.params.id) || !req.body.text) return res.sendStatus(400);
  db.prepare('INSERT INTO replies(post_id,user_id,text) VALUES(?,?,?)').run(req.params.id, req.userId, String(req.body.text));
  res.json({});
});
router.get('/:id/clip', (req, res) => {
  const p = db.prepare('SELECT file, mime FROM posts WHERE id=?').get(req.params.id);
  p?.file ? res.type(p.mime).sendFile(p.file, { root: uploads }) : res.sendStatus(404);
});
module.exports = router;
