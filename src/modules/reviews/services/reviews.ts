import { prisma } from "@/src/server/db"

export async function listProductReviews(productId: string) {
  return prisma.review.findMany({
    where: { productId, status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
    take: 20,
  })
}

export async function createReview(input: {
  productId: string
  userId: string
  authorName: string
  rating: number
  title: string
  body: string
}) {
  const delivered = await prisma.orderItem.findFirst({
    where: {
      variant: { productId: input.productId },
      order: { userId: input.userId, status: "DELIVERED" },
    },
  })
  if (!delivered) throw new Error("REVIEW_REQUIRES_DELIVERY")
  const review = await prisma.review.create({
    data: {
      ...input,
      verified: true,
    },
  })
  const agg = await prisma.review.aggregate({
    where: { productId: input.productId, status: "PUBLISHED" },
    _avg: { rating: true },
    _count: true,
  })
  await prisma.product.update({
    where: { id: input.productId },
    data: { ratingAvg: agg._avg.rating ?? 0, ratingCount: agg._count, reviewCount: agg._count },
  })
  return review
}

export async function voteReview(reviewId: string, userId: string) {
  await prisma.reviewVote.upsert({
    where: { reviewId_userId: { reviewId, userId } },
    update: { value: 1 },
    create: { reviewId, userId, value: 1 },
  })
  const helpful = await prisma.reviewVote.count({ where: { reviewId, value: 1 } })
  await prisma.review.update({ where: { id: reviewId }, data: { helpful } })
}

export async function askQuestion(productId: string, userId: string, body: string) {
  return prisma.question.create({ data: { productId, userId, body } })
}

export async function listQuestions(productId: string) {
  return prisma.question.findMany({
    where: { productId },
    include: { answers: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  })
}
