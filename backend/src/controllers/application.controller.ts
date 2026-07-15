import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import * as applicationService from "../services/application.service.js";

export const list = asyncHandler(async (req: Request, res: Response) => {
  const result = await applicationService.listApplications({
    search: req.query.search as string | undefined,
    status: req.query.status as string | undefined,
    company: req.query.company as string | undefined,
    source: req.query.source as string | undefined,
    dateFrom: req.query.dateFrom as string | undefined,
    dateTo: req.query.dateTo as string | undefined,
    priority: req.query.priority as string | undefined,
    workMode: req.query.workMode as string | undefined,
    sort: req.query.sort as string | undefined,
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
  });
  res.json({ success: true, data: result });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const data = await applicationService.getApplicationById(req.params.id);
  res.json({ success: true, data });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = await applicationService.createApplication(req.body);
  res.status(201).json({ success: true, data });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const data = await applicationService.updateApplication(
    req.params.id,
    req.body
  );
  res.json({ success: true, data });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const data = await applicationService.deleteApplication(req.params.id);
  res.json({ success: true, data });
});

export const addNote = asyncHandler(async (req: Request, res: Response) => {
  const data = await applicationService.addNote(
    req.params.id,
    req.body.content
  );
  res.status(201).json({ success: true, data });
});

export const updateNote = asyncHandler(async (req: Request, res: Response) => {
  const data = await applicationService.updateNote(
    req.params.id,
    req.params.noteId,
    req.body.content
  );
  res.json({ success: true, data });
});

export const deleteNote = asyncHandler(async (req: Request, res: Response) => {
  const data = await applicationService.deleteNote(
    req.params.id,
    req.params.noteId
  );
  res.json({ success: true, data });
});
