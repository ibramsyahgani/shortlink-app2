import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations";
import {
  DUMMY_USER,
  verifyPassword,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/utils";

export async function POST(request: Request) {
  // Basic rate limiting: 10 attempts per IP per minute
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for") ??
    "unknown";

  if (!checkRateLimit(`login:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const { email, password } = parsed.data;

  // Validate credentials against dummy user
  // TODO: replace with DB lookup + bcrypt.compare
  if (
    email !== DUMMY_USER.email ||
    !verifyPassword(password, DUMMY_USER.password)
  ) {
    return NextResponse.json(
      { success: false, error: "Invalid email or password" },
      { status: 401 }
    );
  }

  const token = await createSessionToken({
    userId: DUMMY_USER.id,
    email: DUMMY_USER.email,
    name: DUMMY_USER.name,
  });

  await setSessionCookie(token);

  return NextResponse.json({
    success: true,
    data: { name: DUMMY_USER.name, email: DUMMY_USER.email },
    message: "Logged in successfully",
  });
}
