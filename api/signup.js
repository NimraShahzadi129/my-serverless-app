
const { app } = require('@azure/functions');
const { CosmosClient } = require('@azure/cosmos');
const { randomUUID } = require('crypto');

app.http('signup', {
    methods: ['POST'],
    authLevel: 'anonymous',
    handler: async (request, context) => {

        try {
            const body = await request.json();

            const { name, email } = body;

            if (!name || !email) {
                return {
                    status: 400,
                    jsonBody: {
                        message: 'Name and Email are required'
                    }
                };
            }

            const connectionString =
                process.env.CosmosConnectionString;

            if (!connectionString) {
                throw new Error('Cosmos connection string is missing');
            }

            const client = new CosmosClient(connectionString);

            const database = client.database('UserDB');
            const container = database.container('Users');

            const user = {
                id: randomUUID(),
                name: name,
                email: email
            };

            await container.items.create(user);

            return {
                status: 201,
                jsonBody: {
                    message: `User ${name} saved successfully!`
                }
            };

        } catch (error) {
            context.error('Signup error:', error);

            return {
                status: 500,
                jsonBody: {
                    message: 'Unable to save user'
                }
            };
        }
    }
});
