import Fastify from 'fastify';

const app = Fastify({ logger: false });

interface UserRoute {
  Body: {
    name: string
  }
  Reply: {
    name: string;
    id: string;
    passwordHash: string
  };
}

app.addHook('onRequest', async (request) => {
  console.log('[onRequest]  body:', request.body);
});

app.addHook('preHandler', async (request) => {
  console.log('[preHandler] body:', request.body);
});

app.get('/health', async () => {
  return { status: 'ok' }
})

app.post<UserRoute>('/user', {
  schema: {
    body: {
      type: 'object',
      required: ['name'],
      properties: { name: { type: 'string', minLength: 2 } },
    },
    response: {
      200: {
        type: 'object',
        properties: { id: { type: 'string' }, name: { type: 'string' } },
      },
    },
  },
}, async (request) => ({
  id: '42',
  name: request.body.name,
  passwordHash: 'СЕКРЕТ',
}));

await app.listen({ port: (Number(process.env.API_SERVER_PORT) || 3000), host: '0.0.0.0' });
console.log(`Server is listening ${Number(process.env.API_SERVER_PORT)}`)