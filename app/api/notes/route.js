import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const rawNotes = await prisma.note.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
    });

    // Convert BigInt to standard Number so JSON never crashes
    const notes = rawNotes.map((note) => ({
      ...note,
      id: Number(note.id),
    }));

    return NextResponse.json({ notes });
  } catch (error) {
    console.error("GET error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const text = typeof body?.text === "string" ? body.text.trim() : "";

    if (!text || text.length > 240) {
      return NextResponse.json(
        { message: "Write a note between 1 and 240 characters." },
        { status: 400 }
      );
    }

    const rawNote = await prisma.note.create({
      data: { text },
    });

    const note = {
      ...rawNote,
      id: Number(rawNote.id),
    };

    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    console.error("POST error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}