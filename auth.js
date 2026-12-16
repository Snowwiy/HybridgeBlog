const { Passport } = require('passport');
const { Strategy, ExtractJwt } = require('passport-jwt');
const jwt = require('jsonwebtoken');

const secreto = process.env.JWT_SECRET;
if (!secreto || Buffer.byteLength(secreto) < 32) {
  throw new Error('Configura JWT_SECRET con al menos 32 bytes.');
}

const algoritmo = 'HS256';
const issuer = 'hybridge-blog';
const audience = 'hybridge-blog-api';

const passport = new Passport();
passport.use('jwt', new Strategy({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: secreto,
  algorithms: [algoritmo],
  issuer,
  audience,
}, (payload, done) => {
  if (typeof payload.sub !== 'string' || !payload.sub.trim() || !Number.isSafeInteger(payload.exp)) {
    return done(null, false);
  }
  return done(null, { id: payload.sub });
}));

const autenticar = passport.authenticate('jwt', { session: false });

function firmarToken(usuarioId) {
  return jwt.sign({}, secreto, {
    subject: usuarioId,
    expiresIn: '1h',
    algorithm: algoritmo,
    issuer,
    audience,
  });
}

module.exports = { passport, autenticar, firmarToken };
