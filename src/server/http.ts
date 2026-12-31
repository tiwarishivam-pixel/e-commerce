import { NextResponse } from "next/server"

export function jsonOk<T>(data: T, init?: { status?: number; requestId?: string }) {
  return NextResponse.json({ data, requestId: init?.requestId }, { status: init?.status ?? 200 })
}

export function jsonError(code: string, message: string, status: number, requestId?: string) {
  return NextResponse.json({ error: { code, message, requestId } }, { status })
}

export function getRequestId(req: Request) {
  return req.headers.get("x-request-id") ?? crypto.randomUUID()
}
