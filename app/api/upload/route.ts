import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { Pool } from "pg";

// ⚠️ ปัญหา: สร้าง Pool ใหม่ทุก request ไม่ efficient
// แก้: สร้าง singleton instance
let pool: Pool | null = null;

function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }
  return pool;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    // ⚠️ เพิ่ม validation
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.name.endsWith(".py")) {
      return NextResponse.json({ 
        error: "Invalid file type. Only .py files are allowed" 
      }, { status: 400 });
    }

    // ⚠️ เพิ่มการตรวจสอบขนาดไฟล์ (เช่น จำกัดที่ 1MB)
    const maxSize = 1 * 1024 * 1024; // 1MB
    if (file.size > maxSize) {
      return NextResponse.json({ 
        error: `File too large. Maximum size is ${maxSize / 1024 / 1024}MB` 
      }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "uploads");
    await mkdir(uploadDir, { recursive: true });

    // ⚠️ เพิ่ม timestamp เพื่อป้องกันชื่อไฟล์ซ้ำ
    const timestamp = Date.now();
    const filename = `${timestamp}_${file.name}`;
    const filepath = path.join(uploadDir, filename);
    
    await writeFile(filepath, buffer);

    // ⚠️ ควรเพิ่ม try-catch สำหรับ database
    try {
      const dbPool = getPool();
      await dbPool.query(
        "INSERT INTO uploads (filename, filepath, created_at) VALUES ($1, $2, NOW())",
        [filename, filepath]
      );
    } catch (dbError) {
      console.error("Database error:", dbError);
      // ไม่ return error เพราะไฟล์อัปโหลดสำเร็จแล้ว
    }

    return NextResponse.json({ 
      message: "Upload successful", 
      filename: filename,
      size: file.size 
    });

  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ 
      error: "Upload failed: " + (error as Error).message 
    }, { status: 500 });
  }
}