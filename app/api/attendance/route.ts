import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Fetch attendance records
export async function GET() {
  try {
    const records = await prisma.attendance.findMany({
      include: {
        student: true,
      },
      orderBy: {
        date: "desc",
      },
    });

    return NextResponse.json(records);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch attendance" },
      { status: 500 }
    );
  }
}

// POST - Add attendance
export async function POST(request: Request) {
  try {
    const { studentId, date, status } = await request.json();

    if (!studentId || !date || !["Present", "Absent"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid attendance details" },
        { status: 400 }
      );
    }

    const attendance = await prisma.attendance.create({
      data: {
        studentId: Number(studentId),
        date: new Date(date),
        status,
      },
    });

    return NextResponse.json(attendance, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to add attendance" },
      { status: 500 }
    );
  }
}

// PUT - Update attendance
export async function PUT(request: Request) {
  try {
    const { id, status } = await request.json();

    if (!Number.isInteger(Number(id)) ||
        !["Present", "Absent"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid attendance details" },
        { status: 400 }
      );
    }

    const attendance = await prisma.attendance.update({
      where: { id: Number(id) },
      data: { status },
    });

    return NextResponse.json(attendance);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to update attendance" },
      { status: 500 }
    );
  }
}

// DELETE - Delete attendance
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid attendance ID" },
        { status: 400 }
      );
    }

    await prisma.attendance.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Attendance deleted successfully",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to delete attendance" },
      { status: 500 }
    );
  }
}