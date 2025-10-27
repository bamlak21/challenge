import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Challenge API",
      version: "1.0.0",
      description: "Simple API for user progress tracking",
    },
    servers: [
      {
        url: "http://localhost:3000",
      },
    ],
  },
  apis: ["./server.js"], // path to route files for annotations
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerUi, swaggerSpec };
