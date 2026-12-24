import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { products as fallbackProducts } from "@/lib/shop";

const planPriceMap: Record<string, { price: number; originalPrice: number }> = {
  "application-guarantee": { price: 1200, originalPrice: 1500 },
  "interview-coaching": { price: 1500, originalPrice: 1800 },
  "ultimate-support": { price: 2200, originalPrice: 2500 },
  "all-in-one": { price: 3000, originalPrice: 4000 },
};

export async function GET() {
    try {
        let products = await prisma.product.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });

        if (!products || products.length === 0) {
            return NextResponse.json({
                success: true,
                products: fallbackProducts.map((p) => ({
                    id: p.id,
                    name: p.name,
                    slug: p.slug,
                    description: p.description,
                    price: p.salePrice.toString(),
                    originalPrice: p.originalPrice.toString(),
                    discount: p.discountPercent,
                    image: `/images/products/${p.slug}.png`,
                    category: p.category,
                    status: "ACTIVE",
                    stock: 99,
                    featured: true,
                })),
            });
        }

        // Apply updated plan rates & discount calculation
        products = products.map((prod: any) => {
            const override = planPriceMap[prod.slug];
            if (override !== undefined) {
                const discount = Math.round(
                    ((override.originalPrice - override.price) / override.originalPrice) * 100
                );
                return {
                    ...prod,
                    price: override.price,
                    originalPrice: override.originalPrice,
                    discount,
                };
            }
            return prod;
        });

        return NextResponse.json({
            success: true,
            products,
        });
    } catch (error) {
        console.error("Products API error, using static catalog:", error);

        return NextResponse.json({
            success: true,
            products: fallbackProducts.map((p) => ({
                id: p.id,
                name: p.name,
                slug: p.slug,
                description: p.description,
                price: p.salePrice.toString(),
                originalPrice: p.originalPrice.toString(),
                discount: p.discountPercent,
                image: `/images/products/${p.slug}.png`,
                category: p.category,
                status: "ACTIVE",
                stock: 99,
                featured: true,
            })),
        });
    }
}
