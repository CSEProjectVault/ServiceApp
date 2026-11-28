// Seed data for local and staging. Safe to run more than once (uses upsert).
// Add to backend/package.json:
//   "prisma": { "seed": "ts-node prisma/seed.ts" }
// Run with: npx prisma db seed
//
// Prices below are PLACEHOLDERS in paise. Set the real visit fees and menu prices
// before the pilot. 29900 paise = Rs 299.

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const applianceTypes = [
  { name: 'Air conditioner', defaultWarrantyMonths: 12 },
  { name: 'Refrigerator', defaultWarrantyMonths: 12 },
  { name: 'Washing machine', defaultWarrantyMonths: 24 },
];

const brands = [
  'Samsung',
  'LG',
  'Whirlpool',
  'Godrej',
  'IFB',
  'Voltas',
  'Blue Star',
  'Daikin',
  'Haier',
  'Bosch',
  'Panasonic',
  'Hitachi',
  'Carrier',
];

// type name -> services
const services: Record<
  string,
  { name: string; description: string; visitFeePaise: number; fixedPricePaise: number | null }[]
> = {
  'Air conditioner': [
    { name: 'AC general service', description: 'Cleaning of filters and coils, performance check', visitFeePaise: 29900, fixedPricePaise: 59900 },
    { name: 'AC gas refill', description: 'Gas top-up with leak check', visitFeePaise: 29900, fixedPricePaise: 249900 },
    { name: 'AC not cooling - diagnosis', description: 'Find the fault and give an estimate', visitFeePaise: 29900, fixedPricePaise: null },
  ],
  Refrigerator: [
    { name: 'Refrigerator not cooling - diagnosis', description: 'Find the fault and give an estimate', visitFeePaise: 29900, fixedPricePaise: null },
    { name: 'Refrigerator door gasket replacement', description: 'Replace a worn door seal', visitFeePaise: 29900, fixedPricePaise: 129900 },
  ],
  'Washing machine': [
    { name: 'Washing machine not draining - diagnosis', description: 'Find the fault and give an estimate', visitFeePaise: 29900, fixedPricePaise: null },
    { name: 'Washing machine general service', description: 'Drum clean and inlet and outlet check', visitFeePaise: 29900, fixedPricePaise: 69900 },
  ],
};

async function main() {
  for (const type of applianceTypes) {
    await prisma.applianceType.upsert({
      where: { name: type.name },
      update: { defaultWarrantyMonths: type.defaultWarrantyMonths },
      create: type,
    });
  }

  for (const name of brands) {
    await prisma.brand.upsert({ where: { name }, update: {}, create: { name } });
  }

  for (const [typeName, items] of Object.entries(services)) {
    const type = await prisma.applianceType.findUniqueOrThrow({ where: { name: typeName } });
    for (const item of items) {
      await prisma.service.upsert({
        where: { applianceTypeId_name: { applianceTypeId: type.id, name: item.name } },
        update: {
          description: item.description,
          visitFeePaise: item.visitFeePaise,
          fixedPricePaise: item.fixedPricePaise,
        },
        create: { applianceTypeId: type.id, ...item },
      });
    }
  }

  // Local test users (never run this block against production)
  if (process.env.NODE_ENV !== 'production') {
    await prisma.user.upsert({
      where: { phone: '+919999900001' },
      update: {},
      create: { phone: '+919999900001', name: 'Test Customer', role: 'CUSTOMER', language: 'en' },
    });
    await prisma.user.upsert({
      where: { phone: '+919999900002' },
      update: {},
      create: { phone: '+919999900002', name: 'Test Technician', role: 'TECHNICIAN', language: 'en' },
    });
  }

  console.log('Seed complete');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
