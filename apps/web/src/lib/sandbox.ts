import { cookies } from "next/headers";

const SANDBOX_COOKIE = "sandbox";
const SANDBOX_SECONDS = 60 * 60 * 24 * 7; // as long as the API keeps it
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The key to this visitor's private bag. Scripts in the page cannot read it. */
export async function currentSandbox(): Promise<string | undefined> {
  const id = (await cookies()).get(SANDBOX_COOKIE)?.value;
  return id && UUID.test(id) ? id : undefined;
}

export async function rememberSandbox(id: string) {
  (await cookies()).set(SANDBOX_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SANDBOX_SECONDS,
  });
}
