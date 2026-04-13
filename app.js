//#SEGURIDADERP
require('dotenv').config()
const fastify = require('fastify')({ logger: true })

// CORS para Angular
fastify.register(require('@fastify/cors'), {
  origin: '*'
})

// USERS
fastify.register(require('@fastify/http-proxy'), {
  upstream: 'http://localhost:3000',
  prefix: '/users',
  rewritePrefix: '/users'
})

// GROUPS
fastify.register(require('@fastify/http-proxy'), {
  upstream: 'http://localhost:3001',
  prefix: '/groups',
  rewritePrefix: '/groups'
})

// TICKETS
fastify.register(require('@fastify/http-proxy'), {
  upstream: 'http://localhost:3002',
  prefix: '/tickets',
  rewritePrefix: '/tickets'
})

fastify.listen({ port: 4000 }, () => {
  console.log('Gateway corriendo en http://localhost:4000')
})