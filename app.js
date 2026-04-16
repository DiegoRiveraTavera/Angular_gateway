require('dotenv').config()
const fastify = require('fastify')({ logger: true })
const { logRequest, logError } = require('./logger')

fastify.register(require('@fastify/cors'), {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
})

fastify.register(require('@fastify/jwt'), {
  secret: process.env.JWT_SECRET
})

// ✅ Hook: valida JWT y registra cada request
fastify.addHook('onRequest', async (req, res) => {
  req.startTime = Date.now()

  const rutasPublicas = ['/users/login', '/users/register']
  if (rutasPublicas.includes(req.url)) return

  try {
    await req.jwtVerify()
  } catch (err) {
    await logError({
      method: req.method,
      endpoint: req.url,
      ip: req.ip,
      statusCode: 401,
      errorMessage: 'Token inválido o expirado',
    })
    res.status(401).send({ message: 'Token inválido o expirado' })
  }
})

// ✅ Hook: guarda log al terminar cada respuesta
fastify.addHook('onResponse', async (req, res) => {
  const responseTimeMs = Date.now() - (req.startTime || Date.now())
  const userId = req.user?.id || null

  await logRequest({
    method: req.method,
    endpoint: req.url,
    userId,
    ip: req.ip,
    statusCode: res.statusCode,
    responseTimeMs
  })
})

// ✅ Hook: captura errores no manejados
fastify.addHook('onError', async (req, res, error) => {
  const userId = req.user?.id || null

  await logError({
    method: req.method,
    endpoint: req.url,
    userId,
    ip: req.ip,
    statusCode: res.statusCode,
    errorMessage: error.message,
    stackTrace: error.stack
  })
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