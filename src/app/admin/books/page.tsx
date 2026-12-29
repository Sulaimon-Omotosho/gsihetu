import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma, requireAdmin } from "@/lib/auth";
import AdminBooksClient from "@/components/admin/AdminBooksClient";
import type { BookPublishStatus, BookRecord } from "@/hooks/use-books";

export const metadata: Metadata = {
  title: "Books & Catalog",
};

export default async function AdminBooksPage() {
  await connection();
  await requireAdmin();

  const books = await prisma.book.findMany({
    orderBy: [
      { publishedDate: "desc" },
      { updatedAt: "desc" },
      { title: "asc" },
    ],
    select: {
      id: true,
      slug: true,
      title: true,
      subtitle: true,
      synopsis: true,
      publisher: true,
      imprint: true,
      edition: true,
      isbn10: true,
      isbn13: true,
      pageCount: true,
      publishedDate: true,
      publishedAt: true,
      scheduledFor: true,
      buyOrRefUrl: true,
      status: true,
      coverId: true,
      createdAt: true,
      updatedAt: true,
      cover: {
        select: { id: true, url: true, altText: true },
      },
    },
  });

  const serialized: BookRecord[] = books.map((book) => ({
    ...book,
    status: String(book.status) as BookPublishStatus,
    publishedDate: book.publishedDate ? book.publishedDate.toISOString() : null,
    publishedAt: book.publishedAt ? book.publishedAt.toISOString() : null,
    scheduledFor: book.scheduledFor ? book.scheduledFor.toISOString() : null,
    createdAt: book.createdAt.toISOString(),
    updatedAt: book.updatedAt.toISOString(),
  }));

  const mainBookId =
    serialized.find((book) => book.status === "PUBLISHED")?.id ??
    serialized[0]?.id ??
    null;

  return <AdminBooksClient initialBooks={serialized} mainBookId={mainBookId} />;
}
