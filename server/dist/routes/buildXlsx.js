import { Router } from "express";
import { buildXlsxBodySchema } from "../schemas.js";
import { buildQuizWorkbook } from "../xlsx/fillTemplate.js";
export const buildXlsxRouter = Router();
export function outputFileName(pdfName) {
    const base = pdfName
        .replace(/\.pdf$/i, "")
        .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "_")
        .trim()
        .slice(0, 120);
    return `${base || "quiz"}_quiz.xlsx`;
}
buildXlsxRouter.post("/build-xlsx", async (req, res, next) => {
    try {
        const body = buildXlsxBodySchema.safeParse(req.body);
        if (!body.success) {
            res.status(400).json({ error: "Invalid rows", details: body.error.issues.slice(0, 20) });
            return;
        }
        const file = await buildQuizWorkbook(body.data.rows);
        const name = outputFileName(body.data.fileName);
        const ascii = name.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`);
        res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
        res.send(file);
    }
    catch (err) {
        next(err);
    }
});
