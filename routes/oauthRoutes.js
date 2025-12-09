import express from "express";
import passport from "passport";

const router = express.Router();

// Redirect to GitHub for authentication
router.get(
  "/github",
  passport.authenticate("github", { scope: ["user:email"] })
);

// GitHub OAuth callback route
router.get(
  "/github/callback",
  passport.authenticate("github", {
    failureRedirect: "/",
  }),
  (req, res) => {
    // Successful login, redirect to the frontend dashboard
    res.redirect(`${process.env.CLIENT_URL}/dashboard`);
  }
);

export default router;
