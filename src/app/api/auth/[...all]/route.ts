import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

function missingConfigResponse() {
  return NextResponse.json(
    {
      message:
        "MONGODB_URI is not configured. Copy client/.env.example to client/.env.local and add your MongoDB URI.",
    },
    { status: 503 }
  );
}

export async function GET(request: Request) {
  if (!process.env.MONGODB_URI) {
    return missingConfigResponse();
  }
  const handler = toNextJsHandler(getAuth());
  return handler.GET(request);
}

export async function POST(request: Request) {
  if (!process.env.MONGODB_URI) {
    return missingConfigResponse();
  }
  const handler = toNextJsHandler(getAuth());
  return handler.POST(request);
}
