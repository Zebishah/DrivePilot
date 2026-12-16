const { randomBytes, timingSafeEqual } = require("node:crypto");
const express = require("express");
const passport = require("../config/passport");
const jwt = require("jsonwebtoken");

const router = express.Router();
const frontendBase = (
  process.env.FRONTEND_URL ||
  process.env.Frontend_URL ||
  "http://localhost:5173"
).replace(/\/$/, "");

router.get(
  "/auth/google",
  passport.oauthProviders.google
    ? passport.authenticate("google", { scope: ["profile", "email"] })
    : (_req, res) =>
        res.status(404).json({ error: "Google OAuth is not configured" }),
);
function completeGoogleLogin(req, res, origin) {
  const token = jwt.sign(
    {
      id: req.user.id,
      email: req.user.email,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      isProfileComplete: req.user.isProfileComplete,
      role: req.user.role,
      isUserVerified: req.user.isUserVerified,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  res.set("Cache-Control", "no-store");
  return res.redirect(
    307,
    `${origin}/auth/auth-success?token=${encodeURIComponent(token)}`,
  );
}

router.get(
  "/auth/google/callback",
  passport.oauthProviders.google
    ? passport.authenticate("google", { session: false })
    : (_req, res) =>
        res.status(404).json({ error: "Google OAuth is not configured" }),
  (req, res) => completeGoogleLogin(req, res, frontendBase),
);

// The public Vercel rewrites target these dedicated routes. Both OAuth legs
// use the same explicit callback, independent of proxy forwarding headers.
const vercelOrigin = "https://drive-pilot-topaz.vercel.app";
const callbackURL = `${vercelOrigin}/auth/google/callback`;
const stateCookie = "__Host-drivepilot-google-state";
const stateCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
};

if (passport.oauthProviders.google) {
  router.get("/auth/google/vercel", (req, res, next) => {
    const state = randomBytes(32).toString("hex");
    res.set("Cache-Control", "no-store");
    res.cookie(stateCookie, state, { ...stateCookieOptions, maxAge: 600_000 });
    return passport.authenticate("google", {
      scope: ["profile", "email"],
      callbackURL,
      state,
    })(req, res, next);
  });

  router.get("/auth/google/vercel/callback", (req, res, next) => {
    const { state } = req.query;
    const cookie = (req.headers.cookie || "")
      .split(/;\s*/)
      .find((entry) => entry.startsWith(`${stateCookie}=`))
      ?.slice(stateCookie.length + 1);
    res.set("Cache-Control", "no-store");
    const validState = /^[a-f0-9]{64}$/;
    if (
      typeof state !== "string" ||
      !validState.test(state) ||
      !cookie ||
      !validState.test(cookie) ||
      !timingSafeEqual(Buffer.from(state, "hex"), Buffer.from(cookie, "hex"))
    ) {
      return res.status(400).json({ error: "Invalid Google sign-in state" });
    }
    res.clearCookie(stateCookie, stateCookieOptions);
    return passport.authenticate("google", { session: false, callbackURL })(
      req,
      res,
      next,
    );
  }, (req, res) => completeGoogleLogin(req, res, vercelOrigin));
}

router.get(
  "/auth/facebook",
  passport.oauthProviders.facebook
    ? passport.authenticate("facebook", { scope: ["email"] })
    : (_req, res) =>
        res.status(404).json({ error: "Facebook OAuth is not configured" }),
);

router.get(
  "/auth/facebook/callback",
  passport.oauthProviders.facebook
    ? passport.authenticate("facebook", { session: false })
    : (_req, res) =>
        res.status(404).json({ error: "Facebook OAuth is not configured" }),
  (req, res) => {
    const token = jwt.sign(
      {
        id: req.user.id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        isProfileComplete: req.user.isProfileComplete,
        role: req.user.role,
        isUserVerified: req.user.isUserVerified,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    // Ensure proper formatting of the frontend URL
    res
      .status(307)
      .redirect(
        `${frontendBase}/auth/auth-success?token=${encodeURIComponent(token)}`,
      );
  },
);

module.exports = router;
