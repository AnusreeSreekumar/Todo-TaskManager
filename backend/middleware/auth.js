const jwt = require("jsonwebtoken");

const authorization = (req, res, next) => {
  const token = req.cookies.authtoken;
  // console.log("token: ", token)
  const secretkey = process.env.JWT_SECRET_KEY;
  if (!token) {
    console.log("No token present");
    return res.status(401).json({ message: "Authentication required" });
  } else {
    try {
      const verifytoken = jwt.verify(token, secretkey);
      req.email = verifytoken.Email;
      req.role = verifytoken.Role;
      req.userId = verifytoken._id;
      next();
    } catch (error) {
      console.log("AuthError: ", error);
      return res.status(401).json({
        message: "Invalid or expired token",
      });
    }
  }
};

module.exports = authorization;
