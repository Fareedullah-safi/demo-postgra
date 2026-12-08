import {prisma} from "@/lib/prisma";
import {NextResponse} from "next/server";

export const runtime = "nodejs";

// 1. GET ALL NOTES
export async function GET() {
  try {
    const notes = await prisma.note.findMany({
      take: 50,
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({notes});
    } catch (error) {
    console.error("GET error:", error);
    return NextResponse.json(
      { 
        message: error.message || "Error", 
        stack: error.stack 
      },
      { status: 500 }
    );
  }}

// 2. CREATE A NEW NOTE
export async function POST(request) {
  try {
    const body = await request.json();
    const text = typeof body?.text === "string" ? body.text.trim() : "";

    if (!text || text.length > 240) {
      return NextResponse.json(
        {message: "Write a note between 1 and 240 characters."},
        {status: 400}
      );
    }

    const note = await prisma.note.create({
      data: {
        text: text,
      },
    });

    return NextResponse.json({note}, {status: 201});
  } catch (error) {
    console.error("POST error:", error);
    return NextResponse.json({message: "Could not save the note."}, {status: 500});
  }
}
