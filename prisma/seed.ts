import { PrismaClient, LicenseStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding en cours...');

  const tenant = await prisma.tenant.upsert({
    where: { tenantId: 'acme' },
    update: {},
    create: {
      tenantId: 'acme',
      name: 'ACME Corporation (Test)',
    },
  });

  await prisma.license.upsert({
    where: { id: 'seed-license-acme-001' },
    update: {},
    create: {
      id: 'seed-license-acme-001',
      tenantId: tenant.id,
      maxApps: 2,
      maxExecutionsPer24h: 100,
      validFrom: new Date('2024-01-01T00:00:00Z'),
      validTo: new Date('2026-12-31T23:59:59Z'),
      status: LicenseStatus.ACTIVE,
    },
  });

  console.log('Seed terminé.');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect(); // ← déconnexion garantie, même en cas d'erreur
});
