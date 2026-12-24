const router = require('express').Router();
const { db, uploads } = require('../db');
const upload = require('../upload')(/^(application\/pdf|image\/(png|jpe?g|webp|gif))$/);
// every /:id route only finds songs owned by the logged-in user
router.param('id', (req, res, next, id) => {
  req.song = db.prepare('SELECT * FROM songs WHERE id=? AND user_id=?').get(id, req.userId);
  req.song ? next() : res.status(404).json({ error: 'Song not found.' });
});
router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose a PDF or image.' });
  db.prepare('INSERT INTO songs(user_id,name,file,mime) VALUES(?,?,?,?)').run(req.userId, String(req.body.name || 'Untitled'), req.file.filename, req.file.mimetype);
  res.json({});
});
router.patch('/:id', (req, res) => {
  const { learned = req.song.learned, at = req.song.played } = req.body;
  db.prepare('UPDATE songs SET learned=?, played=? WHERE id=?').run(learned ? 1 : 0, Number(at), req.song.id);
  res.json({});
});
router.get('/:id/file', (req, res) => res.type(req.song.mime).sendFile(req.song.file, { root: uploads }));
router.post('/:id/notes', (req, res) => {
  db.prepare('INSERT INTO notes(song_id,text,created) VALUES(?,?,?)').run(req.song.id, String(req.body.text || ''), String(req.body.date || ''));
  res.json({});
});
module.exports = router;
