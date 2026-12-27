import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

const getAllowedAdminEmails = () => {
  const raw = process.env.ADMIN_ALLOWED_EMAILS || 'sakthipranavs.24cse@kongu.edu,ieeekec24@gmail.com';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
};

const isAllowedAdminEmail = (email) => {
  if (!email) return false;
  return getAllowedAdminEmails().includes(String(email).trim().toLowerCase());
};

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', {
    expiresIn: '30d',
  });
};

// @desc    Auth admin & get token
// @route   POST /api/auth/login
// @access  Public
export const authAdmin = async (req, res) => {
  const { email, password } = req.body;

  if (!isAllowedAdminEmail(email)) {
    return res.status(403).json({
      message: 'Access denied: this email is not authorized for admin access'
    });
  }

  try {
    const admin = await Admin.findOne({ email });
    console.log("Admin Found:", admin);

    if (!admin) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await admin.matchPassword(password);
    console.log("Password Match:", isMatch);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    res.status(200).json({
      token: generateToken(admin._id),
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register a new admin (initial setup)
// @route   POST /api/auth/register
// @access  Private (should be restricted in prod)
export const registerAdmin = async (req, res) => {
  const { name, email, password } = req.body;

  if (!isAllowedAdminEmail(email)) {
    return res.status(403).json({
      message: 'Registration denied: only authorized office-bearer emails are permitted'
    });
  }

  try {
    const adminExists = await Admin.findOne({ email });

    if (adminExists) {
      res.status(400);
      throw new Error('Admin already exists');
    }

    const admin = await Admin.create({
      name,
      email,
      password,
    });

    if (admin) {
      res.status(201).json({
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        token: generateToken(admin._id),
      });
    } else {
      res.status(400);
      throw new Error('Invalid admin data');
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
