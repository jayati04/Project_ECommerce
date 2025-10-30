import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

const prisma = new PrismaClient();

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    // ❗ For debugging
    console.log("Session in dashboard API:", session);

    if (!session || !session.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const customer = await prisma.customer.findUnique({
      where: { email: session.user.email },
      include: {
        orders: {
          include: { items: { include: { product: true } } },
          orderBy: { orderDate: "desc" },
        },
      },
    });

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const totalOrders = customer.orders.length;
    const totalSpent = customer.orders.reduce(
      (sum, o) => sum + o.totalAmount,
      0
    );

    return NextResponse.json({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      totalOrders,
      totalSpent,
      orders: customer.orders,
    });
  } catch (err) {
    console.error("Error in dashboard API:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
