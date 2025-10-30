import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    // 🔒 Check logged-in session
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 🧠 Find the logged-in customer
    const customer = await prisma.customer.findUnique({
      where: { email: session.user.email },
    });
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    // 🧾 Get items array from request body
    const { items } = await req.json(); // [{ productId: number, quantity: number }]
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "No items provided" }, { status: 400 });
    }

    // 💰 Calculate total
    let totalAmount = 0;
    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });
      if (!product)
        return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
      totalAmount += product.price * item.quantity;
    }

    // 🛒 Create order + order items
    const order = await prisma.order.create({
      data: {
        customerId: customer.id,
        totalAmount,
        items: {
          create: items.map((it) => ({
            productId: it.productId,
            quantity: it.quantity,
          })),
        },
      },
      include: { items: { include: { product: true } } },
    });

    return NextResponse.json({
      success: true,
      message: "Order placed successfully!",
      order,
    });
  } catch (error) {
    console.error("Order Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
