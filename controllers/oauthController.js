export const oauthCallback = (req, res) => {
  // User is attached by passport
  req.session.userId = req.user._id;
  req.session.role = req.user.role;

  // Redirect to frontend dashboard
  res.redirect(`${process.env.CLIENT_URL}/dashboard`);
};
