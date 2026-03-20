const sendEmail = require("../services/emailService");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      // Decode token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "default_secret_key");

      req.user = await User.findById(decoded.id);
      const user = await User.findById(decoded.id);
      const email = user.email;
      const username = user.name;
      console.log("Decoded user ID from token:", user);
      if (!req.user) {
        return res.status(401).json({ message: "Not authorized, user not found" });
      }

       const sendingEmail = await sendEmail(email, username, "registration");

        if(sendingEmail instanceof Error){
            return res.status(500).json({ message: 'User registered but failed to send email', error: sendingEmail.message });
        }


      next();
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};

module.exports = { protect };
