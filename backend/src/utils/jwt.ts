import jwt from "jsonwebtoken";

// The fallback is only for local dev; set JWT_SECRET anywhere else.
const DEFAULT_SECRET = process.env.JWT_SECRET ?? "dev-secret-change-me";

export type AuthTokenPayload = {
  userId: string;
  email: string;
};

export function signAuthToken(payload: AuthTokenPayload) {
  return jwt.sign(payload, DEFAULT_SECRET, {
    expiresIn: "7d"
  });
}

export function verifyAuthToken(token: string) {
  return jwt.verify(token, DEFAULT_SECRET) as AuthTokenPayload;
}
