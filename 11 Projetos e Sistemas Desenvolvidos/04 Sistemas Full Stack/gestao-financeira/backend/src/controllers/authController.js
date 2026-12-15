import { getUserProfile, loginUser, registerUser } from "../services/authService.js";

export async function register(req, res, next) {
  try {
    const data = await registerUser(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const data = await loginUser(req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

export async function profile(req, res, next) {
  try {
    const user = await getUserProfile(req.auth.userId);
    res.json(user);
  } catch (error) {
    next(error);
  }
}
