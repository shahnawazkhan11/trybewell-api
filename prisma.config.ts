import "dotenv/config"; // <--- This tells Node to read the .env file at your root

// @ts-ignore
import { defineConfig, env } from "prisma/config"; 

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
  },
});