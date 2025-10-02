import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { query } from "@/lib/db";

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || "1048576"); // 1MB default

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    // Validation
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.name.endsWith(".py")) {
      return NextResponse.json(
        { error: "Invalid file type. Only .py files allowed" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: `File too large. Maximum size is ${
            MAX_FILE_SIZE / 1024 / 1024
          }MB`,
        },
        { status: 400 }
      );
    }

    // Process file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "uploads");
    await mkdir(uploadDir, { recursive: true });

    // Add timestamp to prevent duplicates
    const timestamp = Date.now();
    const filename = `${timestamp}_${file.name}`;
    const filepath = path.join(uploadDir, filename);

    await writeFile(filepath, buffer);

    // Save to database
    try {
      await query(
        "INSERT INTO uploads (filename, filepath, size, created_at) VALUES ($1, $2, $3, NOW())",
        [filename, filepath, file.size]
      );
    } catch (dbError) {
      console.error("Database error:", dbError);
      // Continue even if DB fails - file is already uploaded
    }

    return NextResponse.json({
      message: "Upload successful",
      filename: filename,
      size: file.size,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Upload failed: " + (error as Error).message },
      { status: 500 }
    );
  }
}
