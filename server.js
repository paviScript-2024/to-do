const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const DATA_FILE = path.join(__dirname, 'data.json');
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '25mb' })); // large limit so photos fit on the board
app.use(express.static(__dirname)); // serve index.html from this same folder

const load = () =>
  fs.existsSync(DATA_FILE)
    ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    : { todos: [], notes: [], boards: [] };

const save = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// Generic CRUD for each collection
for (const key of ['todos', 'notes', 'boards']) {
  app.get(`/api/${key}`, (req, res) => {
    res.json(load()[key]);
  });

  app.post(`/api/${key}`, (req, res) => {
    const data = load();
    const item = { id: uid(), createdAt: Date.now(), ...req.body };
    data[key].push(item);
    save(data);
    res.status(201).json(item);
  });

  app.put(`/api/${key}/:id`, (req, res) => {
    const data = load();
    const i = data[key].findIndex((x) => x.id === req.params.id);
    if (i < 0) return res.sendStatus(404);
    data[key][i] = { ...data[key][i], ...req.body, id: req.params.id };
    save(data);
    res.json(data[key][i]);
  });

  app.delete(`/api/${key}/:id`, (req, res) => {
    const data = load();
    data[key] = data[key].filter((x) => x.id !== req.params.id);
    save(data);
    res.sendStatus(204);
  });
}

app.listen(PORT, () => {
  console.log(`마음 노트 is running at http://localhost:${PORT}`);
});
