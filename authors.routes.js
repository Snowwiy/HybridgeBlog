const express = require('express');

function crearRutasAuthors(db, autenticar) {
  const router = express.Router();
  const json = express.json();

  async function buscarAutor(req, res, next) {
    const id = Number(req.params.id);
    const autor = Number.isSafeInteger(id) && id > 0 ? await db.Author.findByPk(id) : null;
    if (!autor) {
      return res.status(404).json({ error: 'Autor no encontrado' });
    }

    res.locals.autor = autor;
    next();
  }

  router.get('/', async (_req, res) => {
    res.json(await db.Author.findAll({ order: [['id', 'ASC']] }));
  });

  router.get('/:id', buscarAutor, (_req, res) => {
    res.json(res.locals.autor);
  });

  router.post('/', autenticar, json, async (req, res) => {
    const nombre = req.body?.name;
    if (typeof nombre !== 'string' || !nombre.trim()) {
      return res.status(400).json({ error: 'El nombre del autor es obligatorio' });
    }

    const autor = await db.Author.create({ name: nombre.trim() });
    res.status(201).json(autor);
  });

  router.patch('/:id', autenticar, json, buscarAutor, async (req, res) => {
    const nombre = req.body?.name;
    if (typeof nombre !== 'string' || !nombre.trim()) {
      return res.status(400).json({ error: 'El nombre del autor es obligatorio' });
    }

    const autor = res.locals.autor;
    await autor.update({ name: nombre.trim() });
    res.json(autor);
  });

  router.delete('/:id', autenticar, buscarAutor, async (_req, res) => {
    await res.locals.autor.destroy();
    res.json({ message: 'Autor eliminado correctamente' });
  });

  return router;
}

module.exports = crearRutasAuthors;
