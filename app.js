require('dotenv').config()
const fastify = require('fastify')({ logger: true })

// ✅ CORS con todos los métodos permitidos
fastify.register(require('@fastify/cors'), {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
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