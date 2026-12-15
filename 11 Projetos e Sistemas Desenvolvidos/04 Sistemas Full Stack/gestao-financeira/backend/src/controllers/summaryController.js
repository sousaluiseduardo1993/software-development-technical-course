import { getUserSummary } from "../services/summaryService.js";

export async function getSummary(req, res, next) {
  try {
    const summary = await getUserSummary(req.auth.userId, req.query);
    res.json(summary);
  } catch (error) {
    next(error);
  }
}
