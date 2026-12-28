import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

// GET - Fetch all students
export async function GET() {
  try {
    const students = await prisma.student.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(students);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch students" },
      { status: 500 }
    );
  }
}

// POST - Add student
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, course } = body;

    if (!name || !email || !course) {
      return NextResponse.json(
        { error: "Name, email and course are required" },
        { status: 400 }
      );
    }

    const student = await prisma.student.create({
      data: {
        name,
        email,
        phone: phone || null,
        course,
      },
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not add student. Email may already exist." },
      { status: 500 }
    );
  }
}

// PUT - Update student
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, email, phone, course } = body;
    const studentId = Number(id);

    if (
      !Number.isInteger(studentId) ||
      studentId <= 0 ||
      !name ||
      !email ||
      !course
    ) {
      return NextResponse.json(
        { error: "Invalid or missing student details" },
        { status: 400 }
      );
    }

    const student = await prisma.student.update({
      where: { id: studentId },
      data: {
        name,
        email,
        phone: phone || null,
        course,
      },
    });

    return NextResponse.json(student);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not update student" },
      { status: 500 }
    );
  }
}

// DELETE - Delete student
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid student ID" },
        { status: 400 }
      );
    }

    await prisma.student.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Student deleted successfully",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not delete student" },
      { status: 500 }
    );
  }
}