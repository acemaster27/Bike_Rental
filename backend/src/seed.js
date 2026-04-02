import bcrypt from 'bcrypt';
import { prisma } from './lib/prisma.js';

/**
 * Seed script — creates the initial owner account and platform config.
 * Run with: npm run seed
 */
async function main() {
  console.log('🌱 Seeding database...\n');

  // Create the owner account
  const ownerPassword = await bcrypt.hash('Owner@123', 12);
  const owner = await prisma.staff.upsert({
    where: { email: 'owner@snaprides.com' },
    update: {},
    create: {
      name: 'Snap Rides Owner',
      email: 'owner@snaprides.com',
      passwordHash: ownerPassword,
      role: 'OWNER',
    },
  });
  console.log(`✅ Owner: ${owner.email} (password: Owner@123)`);

  // Create an employee account
  const empPassword = await bcrypt.hash('Employee@123', 12);
  const employee = await prisma.staff.upsert({
    where: { email: 'employee@snaprides.com' },
    update: {},
    create: {
      name: 'John Employee',
      email: 'employee@snaprides.com',
      passwordHash: empPassword,
      role: 'EMPLOYEE',
    },
  });
  console.log(`✅ Employee: ${employee.email} (password: Employee@123)`);

  // Create platform config
  const configExists = await prisma.platformConfig.findFirst();
  if (!configExists) {
    await prisma.platformConfig.create({
      data: {
        helmetPrice: 50,
        lateFeePerHour: 100,
        maxLateFeeCap: 2000,
        updatedById: owner.id,
      },
    });
    console.log('✅ Platform config: helmet ₹50, late fee ₹100/hr, cap ₹2000');
  }

  // Create sample bikes
  const sampleBikes = [
    {
      name: 'Honda Activa 6G',
      model: 'Activa 6G',
      registrationNumber: 'MH-01-AB-1234',
      price8hrs: 300,
      priceDay: 500,
      priceWeek: 2800,
      priceMonth: 9000,
      cautionDeposit: 1000,
    },
    {
      name: 'Royal Enfield Classic 350',
      model: 'Classic 350',
      registrationNumber: 'MH-01-CD-5678',
      price8hrs: 600,
      priceDay: 1000,
      priceWeek: 5500,
      priceMonth: 18000,
      cautionDeposit: 2000,
    },
    {
      name: 'TVS Jupiter',
      model: 'Jupiter',
      registrationNumber: 'MH-01-EF-9012',
      price8hrs: 250,
      priceDay: 400,
      priceWeek: 2200,
      priceMonth: 7500,
      cautionDeposit: 800,
    },
    {
      name: 'KTM Duke 200',
      model: 'Duke 200',
      registrationNumber: 'MH-01-GH-3456',
      price8hrs: 800,
      priceDay: 1400,
      priceWeek: 7500,
      priceMonth: 25000,
      cautionDeposit: 3000,
    },
    {
      name: 'Bajaj Pulsar 150',
      model: 'Pulsar 150',
      registrationNumber: 'MH-01-IJ-7890',
      price8hrs: 400,
      priceDay: 700,
      priceWeek: 3800,
      priceMonth: 12000,
      cautionDeposit: 1500,
    },
  ];

  for (const bike of sampleBikes) {
    await prisma.bike.upsert({
      where: { registrationNumber: bike.registrationNumber },
      update: {},
      create: bike,
    });
    console.log(`✅ Bike: ${bike.name} (${bike.registrationNumber})`);
  }

  console.log('\n🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
