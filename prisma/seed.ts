import { faker } from '@faker-js/faker';

import { prisma, pool } from '../lib/prisma.js';
import type {
  FlashcardCreateWithoutUserInput,
  TagCreateWithoutFlashcardsInput,
} from '../generated/prisma/models.js';


type FakeFlashCard = FlashcardCreateWithoutUserInput;
type FakeTag = TagCreateWithoutFlashcardsInput;

const fakeUser = () => ({
  email: faker.internet.email(),
  name: `${faker.person.firstName()} ${faker.person.lastName()}`,
  password: faker.internet.password(),
});


const fakeFlashcard = (): FakeFlashCard => ({
  title: faker.lorem.lines(1),
  description: faker.lorem.lines({ min: 1, max: 3 }),
});

const fakeTag = (): FakeTag => ({
  name: faker.commerce.department()
});

const getRandomTags = (tags: FakeTag[]) => {
  const shuffled = [...tags].sort(() => Math.random() - 0.5);
  const count = Math.floor(Math.random() * tags.length) + 1;
  return shuffled.slice(0, count);
};


async function main() {
  console.log("Seeding...");


  const tags = Array.from(
    { length: Math.floor(Math.random() * 5) + 1 },
    fakeTag,
  )


  const flashcards: FakeFlashCard[] = Array.from(
    { length: Math.floor(Math.random() * 10) + 1 },
    fakeFlashcard
  )

  await prisma.user.create({
    data: {
      ...fakeUser(),
      flashcards: {
        create: flashcards.map(flashcard => ({
          ...flashcard,
          tags: {
            connectOrCreate: getRandomTags(tags).map((tag) => ({
              where: { name: tag.name },
              create: { name: tag.name }
            }))
          }
        }))
      }
    }
  })
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1)
  })
