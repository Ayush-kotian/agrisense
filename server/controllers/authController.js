import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import FarmerProfile from '../models/FarmerProfile.js';
import { normalizeLocation } from '../services/locationService.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'agrisense_jwt_super_secret_key_2026', {
    expiresIn: '30d'
  });
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, state, district } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    const loc = normalizeLocation(district || 'Chikkaballapura', state || 'Karnataka');
    if (!loc.success) {
      return res.status(400).json({ message: loc.error });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'A user with this email address already exists.' });
    }

    const user = await User.create({ name, email, password });

    // Auto-create Farmer Profile strictly under supported Karnataka district
    await FarmerProfile.create({
      userId: user._id,
      state: loc.state,
      district: loc.district,
      latitude: loc.latitude,
      longitude: loc.longitude
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const profile = await FarmerProfile.findOne({ userId: req.user._id });
    res.json({ user, profile });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
