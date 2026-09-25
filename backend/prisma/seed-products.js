import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const categorySlug = 'hoodies'; 
  const category = await prisma.category.findFirst({
    where: { slug: categorySlug } 
  });

  if (!category) {
    console.error(`❌ لم يتم العثور على الفئة: ${categorySlug}`);
    return;
  }

  console.log(`✅ تم العثور على الفئة: ${category.name} (${category.id})`);

  const products = Array.from({ length: 10 }).map((_, i) => ({
    categoryId: category.id,
    name: `Premium Heavyweight Hoodie v${i + 1}`,
    description: `هودي عالي الجودة بتصميم عصري (الإصدار ${i + 1}). مثالي للاستخدام اليومي.`,
    price: 250 + (i * 15),
    currency: 'MAD',
    imageUrl: `https://example.com/placeholders/hoodie-${i + 1}.jpg`, // تم التصحيح هنا
    isActive: true // تم التصحيح هنا
  }));

  const result = await prisma.product.createMany({
    data: products,
    skipDuplicates: true,
  });

  console.log(`🎉 تم إنشاء ${result.count} منتجات بنجاح داخل فئة ${category.name}!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });