import {PrismaClient} from "@prisma/client";

// Fix: Allow JSON to serialize BigInt
BigInt.prototype.toJSON = function () {
  return Number(this);
};

const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
