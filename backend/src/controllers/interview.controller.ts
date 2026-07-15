import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import * as interviewService from "../services/interview.service.js";

export const list = asyncHandler(async (req: Request, res: Response) => {
  const data = await interviewService.listInterviews(req.params.id);
  res.json({ success: true, data });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = await interviewService.createInterview(req.params.id, req.body);
  res.status(201).json({ success: true, data });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const data = await interviewService.updateInterview(
    req.params.id,
    req.params.interviewId,
    req.body
  );
  res.json({ success: true, data });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const data = await interviewService.deleteInterview(
    req.params.id,
    req.params.interviewId
  );
  res.json({ success: true, data });
});
