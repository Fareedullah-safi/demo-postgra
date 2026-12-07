import {getPool} from "@/lib/db";
import {NextResponse} from "next/server";

export const runtime = "nodejs";

// Initialize once per Node.js process. Concurrent requests share the same
// promise; if initialization fails, a later request can retry.
let notesTablePromise;

async function ensureNotesTable() {
  if (!notesTablePromise) {
    notesTablePromise = getPool()
      .query(
        `
        CREATE TABLE IF NOT EXISTS notes (
          id BIGSERIAL PRIMARY KEY,
          text VARCHAR(240) NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          CONSTRAINT notes_text_not_blank
            CHECK (length(trim(text)) > 0)
        )
      `
      )
      .catch((error) => {
        notesTablePromise = null;
        throw error;
      });
  }

  return notesTablePromise;
}

export async function GET() {
  try {
    await ensureNotesTable();

    const result = await getPool().query(
      'SELECT id, text, created_at AS "createdAt" FROM notes ORDER BY created_at DESC LIMIT 50'
    );

    return NextResponse.json({notes: result.rows});
  } catch (error) {
    console.error("GET /api/notes failed:", error.message);

    return NextResponse.json(
      {message: "Could not load notes. Check the database setup."},
      {status: 500}
    );
  }
}

export async function POST(request) {
  try {
    await ensureNotesTable();

    const body = await request.json();
    const text = typeof body?.text === "string" ? body.text.trim() : "";

    if (!text || text.length > 240) {
      return NextResponse.json(
        {message: "Write a note between 1 and 240 characters."},
        {status: 400}
      );
    }

    const result = await getPool().query(
      'INSERT INTO notes (text) VALUES ($1) RETURNING id, text, created_at AS "createdAt"',
      [text]
    );

    return NextResponse.json({note: result.rows[0]}, {status: 201});
  } catch (error) {
    console.error("POST /api/notes failed:", error.message);

    return NextResponse.json(
      {message: "Could not save the note. Check the database setup."},
      {status: 500}
    );
  }
}
