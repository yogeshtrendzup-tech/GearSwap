export const getCookieOptions = (maxAgeMs) => {
  const isProd = process.env.NODE_ENV === "production";
  const sameSite = process.env.COOKIE_SAMESITE || (isProd ? "none" : "lax");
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
