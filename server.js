const express = require('express');
const db = require('./models');
const { passport, autenticar } = require('./auth');
const crearRutasAuthors = require('./authors.routes');
const crearRutasPosts = require('./posts.routes');

const app = express();
app.get('/', (_req, res) => {
  res.json({
    api: 'Hybridge Blog',
    autores: '/api/authors',
    publicaciones: '/api/posts',
  });
});
app.use(passport.initialize());
app.use('/api/authors', crearRutasAuthors(db, autenticar));
app.use('/api/posts', crearRutasPosts(db, autenticar));

const puerto = Number(process.env.PORT ?? 3000);
db.sequelize.sync()
  .then(() => {
    app.listen(puerto, () => {
      console.log('Hybridge Blog disponible en el puerto ' + puerto);
    });
  })
  .catch((error) => {
    console.error('No se pudo iniciar la base de datos:', error.message);
    process.exitCode = 1;
  });
