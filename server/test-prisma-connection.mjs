import { prisma } from "./src/config/prisma.js";

try {
  const result = await prisma.$queryRaw`SELECT 1 AS connection_test`;
  console.log("Database connection successful:", result);
} catch (error) {
  console.error("Database connection failed:", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
