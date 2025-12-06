// Development-only authentication bypass
// This allows testing without email verification

export const DEV_USER = {
  id: "00000000-0000-0000-0000-000000000000",
  email: "dev@toolzspace.local",
  created_at: new Date().toISOString(),
};

export function isDevMode() {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_DEV_AUTH === "true"
  );
}
