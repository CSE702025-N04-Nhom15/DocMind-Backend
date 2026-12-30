const { PrismaClient } = require('@prisma/client');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const db = new PrismaClient();
const rollback = new Error('rollback test data');

async function check(tx) {
  const key = randomUUID();
  const user = await tx.user.create({
    data: { email: key + '@example.invalid', passwordHash: 'test-only' }
  });
  const doc = await tx.document.create({
    data: { userId: user.id, title: 'Sample', fileKey: key, mimeType: 'application/pdf', size: 1 }
  });
  for (const row of [user, doc]) assert.ok(row.updatedAt instanceof Date);
  await tx.$executeRaw`SELECT pg_sleep(0.05)`;
  const changed = [
    await tx.user.update({ where: { id: user.id }, data: { status: 'LOCKED' } }),
    await tx.document.update({ where: { id: doc.id }, data: { title: 'Updated' } })
  ];
  for (const [i, old] of [user, doc].entries()) {
    assert.ok(changed[i].updatedAt > old.updatedAt);
    assert.deepEqual(changed[i].createdAt, old.createdAt);
  }
  await tx.$executeRaw`SELECT pg_sleep(0.05)`;
  await tx.$executeRaw`UPDATE users SET status = 'ACTIVE' WHERE id = ${user.id}`;
  await tx.$executeRaw`UPDATE documents SET title = 'Sample' WHERE id = ${doc.id}`;
  assert.ok((await tx.user.findUniqueOrThrow({where:{id:user.id}})).updatedAt > changed[0].updatedAt);
  assert.ok((await tx.document.findUniqueOrThrow({where:{id:doc.id}})).updatedAt > changed[1].updatedAt);
  throw rollback;
}

db.$transaction(check).catch(error => {
  if (error !== rollback) throw error;
  console.log('PASS users/documents timestamps (Prisma and SQL), rolled back');
}).finally(() => db.$disconnect());
