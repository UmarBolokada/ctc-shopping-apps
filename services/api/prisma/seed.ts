import { PrismaClient, ProductStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const fragrance = await prisma.category.upsert({
    where: { slug: "fragrance" },
    update: {},
    create: { name: "Fragrance", slug: "fragrance" },
  });
  const beauty = await prisma.category.upsert({
    where: { slug: "beauty-gifts" },
    update: {},
    create: { name: "Beauty & Gift Sets", slug: "beauty-gifts" },
  });
  const products = [
    { name: "Golden Hour", slug: "golden-hour", description: "Warm, elegant notes for every day.", price: "280.00", compareAt: "320.00", stock: 18, featured: true, categoryId: fragrance.id },
    { name: "Velvet Bloom", slug: "velvet-bloom", description: "A soft floral fragrance for special moments.", price: "240.00", stock: 12, featured: true, categoryId: fragrance.id },
    { name: "Everyday Glow Set", slug: "everyday-glow-set", description: "A thoughtful gift for your daily routine.", price: "190.00", stock: 9, featured: false, categoryId: beauty.id },
    { name: "Midnight Luxe", slug: "midnight-luxe", description: "A bold scent with a refined finish.", price: "350.00", stock: 6, featured: true, categoryId: fragrance.id },
  ];
  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        ...product,
        price: product.price,
        compareAt: "compareAt" in product ? product.compareAt : null,
        status: ProductStatus.ACTIVE,
      },
    });
  }

  const sampleSlides = [
    {
      id: "ctc-promo-signature",
      title: "Discover Your Signature Scent",
      description: "Find a fragrance that feels unmistakably yours.",
      imageUrl: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1600&q=85",
      buttonLabel: "Explore fragrance",
      destinationUrl: "/shop?category=fragrance",
      productId: "golden-hour",
      categoryId: fragrance.id,
    },
    {
      id: "ctc-promo-luxury",
      title: "Luxury in Every Drop",
      description: "A thoughtful finishing touch for your everyday ritual.",
      imageUrl: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1600&q=85",
      buttonLabel: "Discover the collection",
      destinationUrl: "/shop",
      productId: "midnight-luxe",
      categoryId: fragrance.id,
    },
    {
      id: "ctc-promo-perfect",
      title: "Find Your Perfect Fragrance",
      description: "Explore soft florals and warm, memorable notes.",
      imageUrl: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1600&q=85",
      buttonLabel: "Browse fragrances",
      destinationUrl: "/shop?category=fragrance",
      productId: "velvet-bloom",
      categoryId: fragrance.id,
    },
    {
      id: "ctc-promo-moments",
      title: "Make Every Moment Memorable",
      description: "Beautiful scents for the moments that matter.",
      imageUrl: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1600&q=85",
      buttonLabel: "Find your scent",
      destinationUrl: "/shop",
      productId: "golden-hour",
      categoryId: fragrance.id,
    },
    {
      id: "ctc-promo-gifting",
      title: "A Little Something Special",
      description: "Thoughtful gifts, chosen with care.",
      imageUrl: "https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1600&q=85",
      buttonLabel: "Explore gift sets",
      destinationUrl: "/shop?category=gift-sets",
      productId: "everyday-glow-set",
      categoryId: beauty.id,
    },
    {
      id: "ctc-promo-beauty",
      title: "Your Daily Dose of Lovely",
      description: "Make a little room for a moment of self-care.",
      imageUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1600&q=85",
      buttonLabel: "Explore beauty",
      destinationUrl: "/shop?category=beauty",
      productId: "everyday-glow-set",
      categoryId: beauty.id,
    },
    {
      id: "ctc-promo-evening",
      title: "A Scent That Stays With You",
      description: "Discover a more expressive side of fragrance.",
      imageUrl: "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=1600&q=85",
      buttonLabel: "Meet Midnight Luxe",
      destinationUrl: "/shop",
      productId: "midnight-luxe",
      categoryId: fragrance.id,
    },
  ];

  const existingSlideCount = await prisma.promotionalSlide.count();
  if (existingSlideCount === 0) {
    const seededProducts = await prisma.product.findMany({
      where: { slug: { in: products.map(({ slug }) => slug) } },
      select: { id: true, slug: true },
    });
    const productIdBySlug = new Map(seededProducts.map(({ id, slug }) => [slug, id]));
    for (const [displayOrder, slide] of sampleSlides.entries()) {
      await prisma.promotionalSlide.upsert({
        where: { id: slide.id },
        update: {},
        create: {
          ...slide,
          productId: productIdBySlug.get(slide.productId),
          displayOrder,
          durationSeconds: 30,
          active: true,
        },
      });
    }
  } else {
    console.log("Promotional slides already exist; keeping administrator changes.");
  }
  console.log("Seeded CTC sample catalogue and seven promotional slides.");
}

main()
  .catch((error: unknown) => {
    console.error("Could not seed the CTC database:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
