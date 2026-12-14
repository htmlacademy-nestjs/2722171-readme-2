import { PostStatus, Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const seedPostId = '8be1da24-3361-4f3d-b8df-06f65c094cf0';
const seedAuthorId = '00000000-0000-4000-8000-000000000001';

async function seed(): Promise<void> {
  const content = {
    type: 'text',
    title: 'Welcome to Readme',
    announcement:
      'The first seeded publication confirms that the Readme service is ready.',
    text: 'This seeded publication confirms that PostgreSQL and Prisma are ready and demonstrates the complete shape of a valid text publication in the Readme service.',
  };

  await prisma.post.upsert({
    where: { id: seedPostId },
    update: {
      authorId: seedAuthorId,
      content: content as Prisma.InputJsonValue,
      searchTitle: content.title,
    },
    create: {
      id: seedPostId,
      authorId: seedAuthorId,
      isRepost: false,
      content: content as Prisma.InputJsonValue,
      searchTitle: content.title,
      tags: ['nestjs', 'prisma'],
      status: PostStatus.published,
    },
  });
}

seed()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
