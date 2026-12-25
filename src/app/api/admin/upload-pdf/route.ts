import { NextResponse } from "next/server";
import { verifyAdminForApi } from "@/lib/auth/adminApi";

const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(request: Request) {
  const auth = await verifyAdminForApi();
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid file upload." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please select or drop a PDF file." },
      { status: 400 }
    );
  }

  const isPdfType =
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf");

  if (!isPdfType) {
    return NextResponse.json(
      { error: "Only PDF files (.pdf) are allowed." },
      { status: 400 }
    );
  }

  if (file.size > MAX_PDF_BYTES) {
    return NextResponse.json(
      { error: "PDF file must be 25 MB or smaller." },
      { status: 400 }
    );
  }

  const cleanBaseName = file.name
    .replace(/\.pdf$/i, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "book";

  const filePath = `pdfs/${Date.now()}-${cleanBaseName}.pdf`;
  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await auth.supabase.storage
    .from("book-pdfs")
    .upload(filePath, arrayBuffer, {
      contentType: "application/pdf",
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message ?? "Could not upload PDF file." },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = auth.supabase.storage.from("book-pdfs").getPublicUrl(filePath);

  return NextResponse.json(
    { ok: true, pdfUrl: publicUrl, fileName: file.name },
    { status: 201 }
  );
}
