import { prisma } from "./src/config/prisma.js";

try {
  console.log("Prisma import successful");
  await prisma.$disconnect();
  console.log("Prisma disconnect successful");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
