require('dotenv').config()
const fastify = require('fastify')({ logger: true })

fastify.register(require('@fastify/cors'), {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
})

// ✅ Registrar JWT
fastify.register(require('@fastify/jwt'), {
  secret: process.env.JWT_SECRET
})

// ✅ Hook que valida el token en todas las rutas EXCEPTO login y register
fastify.addHook('onRequest', async (req, res) => {
  const rutasPublicas = ['/users/login', '/users/register']
  if (rutasPublicas.includes(req.url)) return

  try {
    await req.jwtVerify()
  } catch (err) {
    res.status(401).send({ message: 'Token inválido o expirado' })
  }
})

fastify.register(require('@fastify/http-proxy'), {
  upstream: 'http://localhost:3000',
  prefix: '/users',
  rewritePrefix: ''
})

fastify.register(require('@fastify/http-proxy'), {
  upstream: 'http://localhost:3001',
  prefix: '/groups',
  rewritePrefix: ''
})

fastify.register(require('@fastify/http-proxy'), {
  upstream: 'http://localhost:3002',
  prefix: '/tickets',
  rewritePrefix: ''
})

fastify.listen({ port: 4000 }, () => {
  console.log('Gateway corriendo en http://localhost:4000')
})