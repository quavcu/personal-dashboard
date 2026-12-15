const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const greeting = process.env.GREETING || 'Hello from your deployed app!';

//bookmarks are kept in memory, so they reset when the server restarts
let items = [];
let nextId = 1;

//parse JSON request bodies
app.use(express.json());

//log every request with time, method and url
app.use((req, res, next) => {
   console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
   next();
});

//only send the front-end files, so server.js and package.json stay private
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/app.js', (req, res) => res.sendFile(path.join(__dirname, 'app.js')));
app.get('/styles.css', (req, res) =>
   res.sendFile(path.join(__dirname, 'styles.css')),
);
app.use('/images', express.static(path.join(__dirname, 'images')));

//message from the environment variable
app.get('/api/message', (req, res) => {
   res.json({ message: greeting });
});

//get all bookmarks
app.get('/api/items', (req, res) => {
   res.json(items);
});

//validate and add a new bookmark
app.post('/api/items', (req, res) => {
   const { name, url } = req.body || {};

   if (!name || !url) {
      return res.status(400).json({ error: 'Name and URL are required' });
   }

   const item = { id: nextId++, name, url };
   items.push(item);
   res.status(201).json(item);
});

//delete a bookmark by id
app.delete('/api/items/:id', (req, res) => {
   items = items.filter((x) => x.id !== Number(req.params.id));
   res.status(204).end();
});

app.listen(PORT, () => {
   console.log(`Server is running on port ${PORT}`);
   console.log(`GREETING: ${greeting}`);
});
