import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Fetch fee records
export async function GET() {
  try {
    const fees = await prisma.fee.findMany({
      include: { student: true },
      orderBy: { id: "desc" },
    });

    return NextResponse.json(fees);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch fee records" },
      { status: 500 }
    );
  }
}

// POST - Add fee record
export async function POST(request: Request) {
  try {
    const { studentId, amount, paidAmount, dueDate } =
      await request.json();

    const total = Number(amount);
    const paid = Number(paidAmount ?? 0);

    if (
      !Number.isInteger(Number(studentId)) ||
      Number(studentId) <= 0 ||
      !Number.isFinite(total) ||
      total <= 0 ||
      !Number.isFinite(paid) ||
      paid < 0 ||
      paid > total ||
      (dueDate && isNaN(Date.parse(dueDate)))
    ) {
      return NextResponse.json(
        { error: "Invalid fee details" },
        { status: 400 }
      );
    }

    const fee = await prisma.fee.create({
      data: {
        studentId: Number(studentId),
        amount: total,
        paidAmount: paid,
        dueDate: dueDate ? new Date(dueDate) : null,
        status: paid >= total ? "Paid" : paid > 0 ? "Partial" : "Pending",
      },
    });

    return NextResponse.json(fee, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to add fee record" },
      { status: 500 }
    );
  }
}

// PUT - Update fee record
export async function PUT(request: Request) {
  try {
    const { id, amount, paidAmount, dueDate } = await request.json();

    const total = Number(amount);
    const paid = Number(paidAmount);

    if (
      !Number.isInteger(Number(id)) ||
      Number(id) <= 0 ||
      !Number.isFinite(total) ||
      total <= 0 ||
      !Number.isFinite(paid) ||
      paid < 0 ||
      paid > total ||
      (dueDate && isNaN(Date.parse(dueDate)))
    ) {
      return NextResponse.json(
        { error: "Invalid fee details" },
        { status: 400 }
      );
    }

    const fee = await prisma.fee.update({
      where: { id: Number(id) },
      data: {
        amount: total,
        paidAmount: paid,
        dueDate: dueDate ? new Date(dueDate) : null,
        status: paid >= total ? "Paid" : paid > 0 ? "Partial" : "Pending",
      },
    });

    return NextResponse.json(fee);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to update fee" },
      { status: 500 }
    );
  }
}

// DELETE - Delete fee record
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid fee ID" },
        { status: 400 }
      );
    }

    await prisma.fee.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Fee record deleted successfully",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to delete fee record" },
      { status: 500 }
    );
  }
}