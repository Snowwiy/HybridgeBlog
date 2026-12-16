const express = require('express');

function leerCampos(cuerpo, parcial) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    return null;
  }

  const campos = {};
  for (const nombre of ['title', 'content']) {
    if (parcial && !Object.hasOwn(cuerpo, nombre)) {
      continue;
    }

    const valor = cuerpo[nombre];
    if (typeof valor !== 'string' || !valor.trim()) {
      return null;
    }
    campos[nombre] = valor.trim();
  }

  if (!parcial || Object.hasOwn(cuerpo, 'authorId')) {
    const { authorId } = cuerpo;
    if (!Number.isSafeInteger(authorId) || authorId < 1) {
      return null;
    }
    campos.authorId = authorId;
  }

  return Object.keys(campos).length ? campos : null;
}

function crearRutasPosts(db, autenticar) {
  const router = express.Router();

  const json = express.json();

  async function buscarPost(req, res, next) {
    const id = Number(req.params.id);
    const post = Number.isSafeInteger(id) && id > 0
      ? await db.Post.findByPk(id)
      : null;
    if (!post) {
      return res.status(404).json({ error: 'Publicación no encontrada' });
    }

    res.locals.post = post;
    next();
  }

  router.post('/', autenticar, json, async (req, res) => {
    const campos = leerCampos(req.body, false);
    if (!campos) {
      return res.status(400).json({ error: 'Envía title, content y un authorId válido' });
    }
    if (!(await db.Author.findByPk(campos.authorId))) {
      return res.status(404).json({ error: 'Autor no encontrado' });
    }

    const post = await db.Post.create(campos);
    res.location(req.baseUrl + '/' + post.id).status(201).json(post);
  });

  router.get('/', async (_req, res) => {
    const posts = await db.Post.findAll({ order: [['id', 'ASC']] });
    res.json(posts);
  });

  router.get('/:id', buscarPost, (_req, res) => {
    res.json(res.locals.post);
  });

  router.patch('/:id', autenticar, json, buscarPost, async (req, res) => {
    const campos = leerCampos(req.body, true);
    if (!campos) {
      return res.status(400).json({ error: 'Envía al menos un campo válido para actualizar' });
    }
    if ('authorId' in campos && !(await db.Author.findByPk(campos.authorId))) {
      return res.status(404).json({ error: 'Autor no encontrado' });
    }

    const post = res.locals.post;
    await post.update(campos);
    res.json(post);
  });

  router.delete('/:id', autenticar, buscarPost, async (_req, res) => {
    await res.locals.post.destroy();
    res.json({ message: 'Publicación eliminada correctamente' });
  });

  return router;
}

module.exports = crearRutasPosts;
