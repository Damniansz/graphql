import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { randomUUID } from 'crypto';

let productos = [
    {
        id: randomUUID(),
        nombre: 'Laptop HP',
        precio: 1000,
        stock: 10
    },
    {
        id: randomUUID(),
        nombre: 'Mouse',
        precio: 25,
        stock: 30
    }
];

const typeDefs = `#graphql
    input ProductosInput {
        nombre: String!
        precio: Float!
        stock: Int!
    }

    type Producto {
        id: ID!
        nombre: String!
        precio: Float!
        stock: Int!
    }

    type Query {
        ObtenerProductos: [Producto!]!
        ObtenerProductoPorID(id: ID!): Producto
    }

    type Mutation {
        crearProducto(datos: ProductosInput!): Producto!
        actualizarProducto(id: ID!, datos: ProductosInput!): Producto
        eliminarProducto(id: ID!): Boolean!
    }
`;

const resolvers = {
    Query: {
        ObtenerProductos: () => productos,
        ObtenerProductoPorID: (_, { id }) => productos.find(p => p.id === id) ?? null
    },
    Mutation: {
        crearProducto: (_, { datos }) => {
            const nuevoProducto = {
                id: randomUUID(),
                ...datos
            };
            productos.push(nuevoProducto);
            return nuevoProducto;
        },
        actualizarProducto: (_, { id, datos }) => {
            const indice = productos.findIndex(p => p.id === id);

            if (indice === -1) {
                return null;
            }

            productos[indice] = {
                ...productos[indice],
                ...datos
            };

            return productos[indice];
        },
        eliminarProducto: (_, { id }) => {
            const longitudInicial = productos.length;
            productos = productos.filter(p => p.id !== id);
            return productos.length < longitudInicial;
        }
    }
};

const server = new ApolloServer({
    typeDefs,
    resolvers
});

const { url } = await startStandaloneServer(server, {
    listen: { port: Number(process.env.PORT) || 4000 }
});

console.log(`Servidor listo en ${url}`);