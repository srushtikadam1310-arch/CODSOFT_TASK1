import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Fetch all exam records
export async function GET() {
  try {
    const exams = await prisma.exam.findMany({
      include: { student: true },
      orderBy: { examDate: "desc" },
    });

    return NextResponse.json(exams);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch exams" },
      { status: 500 }
    );
  }
}

// POST - Add exam record
export async function POST(request: Request) {
  try {
    const { studentId, subject, totalMarks, obtainedMarks, examDate } =
      await request.json();

    const total = Number(totalMarks);
    const obtained = Number(obtainedMarks);

    if (
      !Number.isInteger(Number(studentId)) ||
      Number(studentId) <= 0 ||
      !subject?.trim() ||
      !Number.isInteger(total) ||
      !Number.isInteger(obtained) ||
      total <= 0 ||
      obtained < 0 ||
      obtained > total ||
      !examDate ||
      isNaN(Date.parse(examDate))
    ) {
      return NextResponse.json(
        { error: "Invalid exam details" },
        { status: 400 }
      );
    }

    const exam = await prisma.exam.create({
      data: {
        studentId: Number(studentId),
        subject: subject.trim(),
        totalMarks: total,
        obtainedMarks: obtained,
        examDate: new Date(examDate),
      },
    });

    return NextResponse.json(exam, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to add exam" },
      { status: 500 }
    );
  }
}

// PUT - Update exam record
export async function PUT(request: Request) {
  try {
    const { id, subject, totalMarks, obtainedMarks, examDate } =
      await request.json();

    const total = Number(totalMarks);
    const obtained = Number(obtainedMarks);

    if (
      !Number.isInteger(Number(id)) ||
      Number(id) <= 0 ||
      !subject?.trim() ||
      !Number.isInteger(total) ||
      !Number.isInteger(obtained) ||
      total <= 0 ||
      obtained < 0 ||
      obtained > total ||
      !examDate ||
      isNaN(Date.parse(examDate))
    ) {
      return NextResponse.json(
        { error: "Invalid exam details" },
        { status: 400 }
      );
    }

    const exam = await prisma.exam.update({
      where: { id: Number(id) },
      data: {
        subject: subject.trim(),
        totalMarks: total,
        obtainedMarks: obtained,
        examDate: new Date(examDate),
      },
    });

    return NextResponse.json(exam);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to update exam" },
      { status: 500 }
    );
  }
}

// DELETE - Delete exam record
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid exam ID" },
        { status: 400 }
      );
    }

    await prisma.exam.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Exam deleted successfully",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to delete exam" },
      { status: 500 }
    );
  }
}