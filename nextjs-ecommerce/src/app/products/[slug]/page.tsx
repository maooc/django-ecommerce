import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Message from "@/components/Message";
import ProductDetailClient from "./ProductDetailClient";

interface PageProps {
  params: { slug: string };
}

export default async function ProductPage({ params }: PageProps) {
  const product = await prisma.product.findUnique({
    where: {
      slug: params.slug,
      active: true,
    },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
      reviews: {
        where: { active: true },
        include: {
          user: {
            select: { id: true, username: true },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const categories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Message />
        <ProductDetailClient product={product} categories={categories} />
      </main>
    </>
  );
}
