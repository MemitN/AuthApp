import { User } from "../models/User.js";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { MailtrapTransport } from "mailtrap";

// Mailtrap transporter
const transport = nodemailer.createTransport(
  MailtrapTransport({
    token: process.env.MAILTRAP_TOKEN,
  })
);

const sender = {
  address: process.env.MAILTRAP_SENDER_EMAIL,
  name: process.env.MAILTRAP_SENDER_NAME,
};

// REGISTER
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already exists" });

    const user = await User.create({
      name,
      email,
      password,
      isVerified: false,
    });

    const token = jwt.sign({ id: user._id }, process.env.SESSION_SECRET, {
      expiresIn: "1d",
    });

    const verifyUrl = `${process.env.SERVER_URL}/api/auth/verify/${token}`;

    await transport.sendMail({
      from: sender,
      to: email,
      subject: "Verify your account",
      html: `
        <h2>Email Verification</h2>
        <p>Click the link below to verify your email:</p>
        <a href="${verifyUrl}" style="padding: 10px 20px; background: green; color: white; text-decoration:none;">
          Verify Email
        </a>
      `,
    });

    res.status(201).json({
      message: "Registration successful! Check your email to verify your account.",
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });
    if (!user.isVerified)
      return res.status(403).json({ message: "Please verify your email first" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    req.session.userId = user._id;

    res.status(200).json({ user });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// VERIFY EMAIL
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const decoded = jwt.verify(token, process.env.SESSION_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) return res.status(400).json({ message: "Invalid token" });

    user.isVerified = true;
    await user.save();

    res.redirect(`${process.env.CLIENT_URL}/login`);

  } catch (err) {
    res.status(400).json({ message: "Token expired or invalid" });
  }
};

// LOGOUT
export const logout = async (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out successfully" });
  });
};

// CURRENT USER
export const getCurrentUser = async (req, res) => {
  if (!req.session.userId)
    return res.status(401).json({ message: "Not authenticated" });

  const user = await User.findById(req.session.userId).select("-password");

  res.json({ user });
};
