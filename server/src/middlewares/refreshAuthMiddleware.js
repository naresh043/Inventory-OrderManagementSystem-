const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Refresh token missing" });
  }

  if (!process.env.JWT_REFRESH_SECRET) {
    return res
      .status(500)
      .json({ message: "Refresh token secret is not configured" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    req.user = decoded; // { userId, role }
    next();
  } catch {
    return res.status(401).json({ message: "Invalid refresh token" });
  }
};
