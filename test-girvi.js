const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
  try {
    const customer = await prisma.customer.findFirst();
    if (!customer) {
      console.log('No customer found to test with.');
      return;
    }
    const user = await prisma.user.findFirst();

    console.log("Customer ID:", customer.id);
    
    const result = await prisma.$transaction(async (tx) => {
      const account = await tx.girviAccount.create({
        data: {
          customerId: customer.id,
          itemDescription: "Testing Girvi",
          weight: 10,
          loanAmount: 5000,
          interestRate: 2,
          startDate: new Date("2026-10-10"),
          dueDate: new Date("2026-10-11"),
          status: "ACTIVE",
        },
      });

      await tx.transaction.create({
        data: {
          type: "LOAN_GIVEN",
          amount: 5000,
          description: `Girvi Loan Given for: Testing Girvi`,
          customerId: customer.id,
          userId: user?.id,
        },
      });

      return account;
    });
    
    console.log("Success:", result);
  } catch (error) {
    console.log("Prisma Error:", error.message);
  } finally {
    process.exit(0);
  }
}

test();
