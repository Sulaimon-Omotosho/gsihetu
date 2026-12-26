import { NextResponse } from "next/server";
import { auth, prisma } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || !session.user.isActive) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    postsCount,
    booksCount,
    pressCount,
    draftPosts,
    factCheckedPosts,
    brokenPress,
  ] = await Promise.all([
    prisma.blogPost.count(),
    prisma.book.count(),
    prisma.pressItem.count(),
    prisma.blogPost.count({ where: { status: "DRAFT" } }),
    prisma.blogPost.count({ where: { status: "FACT_CHECKED" } }),
    prisma.pressItem.count({ where: { isBroken: true } }),
  ]);

  return NextResponse.json({
    counts: {
      posts: postsCount,
      books: booksCount,
      press: pressCount,
      draftPosts,
      factCheckedPosts,
      brokenPress,
    },
  });
}
