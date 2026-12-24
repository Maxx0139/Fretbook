const { DatabaseSync } = require('node:sqlite');
const fs = require('fs'), path = require('path');
const data = path.join(__dirname, 'data');
fs.mkdirSync(path.join(data, 'uploads'), { recursive: true });
const db = new DatabaseSync(path.join(data, 'fretbook.db'));
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE, hash TEXT, profile TEXT DEFAULT '{}', settings TEXT DEFAULT '{}');
CREATE TABLE IF NOT EXISTS songs(id INTEGER PRIMARY KEY, user_id INTEGER, name TEXT, file TEXT, mime TEXT, learned INTEGER DEFAULT 0, played INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY, song_id INTEGER, text TEXT, created TEXT);
CREATE TABLE IF NOT EXISTS practice(user_id INTEGER, day TEXT, seconds INTEGER, PRIMARY KEY(user_id, day));
CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, user_id INTEGER, title TEXT, body TEXT, tags TEXT, file TEXT, mime TEXT);
CREATE TABLE IF NOT EXISTS replies(id INTEGER PRIMARY KEY, post_id INTEGER, user_id INTEGER, text TEXT);
`);
module.exports = { db, uploads: path.join(data, 'uploads') };
