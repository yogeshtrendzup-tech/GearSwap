export const getCookieOptions = (maxAgeMs) => {
  const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
  const sameSite = process.env.COOKIE_SAMESITE || "lax";
  const secure = isProd || sameSite === "none";

  const options = {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
  };

  if (typeof maxAgeMs === "number") {
    options.maxAge = maxAgeMs;
  }

  return options;
};
