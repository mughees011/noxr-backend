const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "No token" });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      return res.status(401).json({ message: "Not authorized" });
    }

    req.admin = admin;
    next();

  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};




// const jwt = require("jsonwebtoken");
// const Admin = require("../models/Admin");

// module.exports = async (req, res, next) => {
//   try {
//     console.log("AUTH HEADER:", req.headers.authorization);

//     const authHeader = req.headers.authorization;

//     if (!authHeader) {
//       console.log("NO AUTH HEADER");
//       return res.status(401).json({ message: "No token" });
//     }

//     const token = authHeader.split(" ")[1];

//     console.log("TOKEN RECEIVED:", token);
//     console.log("JWT SECRET:", process.env.JWT_SECRET);

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     console.log("DECODED:", decoded);

//     const admin = await Admin.findById(decoded.id);

//     if (!admin) {
//       console.log("ADMIN NOT FOUND");
//       return res.status(401).json({ message: "Not authorized" });
//     }

//     req.admin = admin;
//     next();

//   } catch (error) {
//     console.log("JWT ERROR:", error.message);
//     return res.status(403).json({ message: "Invalid token" });
//   }
// };