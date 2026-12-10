const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { randomUUID } = require("node:crypto");
const authenticate = require("../middleware/auth");
const s3 = require("../config/awsConfig");
const { logger } = require("../utils/logger");

const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function matchesFileHeader(body, type) {
  if (!Buffer.isBuffer(body)) return false;
  if (type === "application/pdf") return body.subarray(0, 5).toString() === "%PDF-";
  if (type === "image/jpeg") return body.length >= 3 && body[0] === 255 && body[1] === 216 && body[2] === 255;
  if (type === "image/png") return body.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/webp") return body.subarray(0, 4).toString() === "RIFF" && body.subarray(8, 12).toString() === "WEBP";
  return false;
}

function createOnboardingDocumentRouter({ auth = authenticate, storage = s3, env = process.env } = {}) {
  const router = express.Router();
  let active = 0;
  router.post("/", rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: "draft-7", legacyHeaders: false, message: { message: "Too many document uploads. Please try again later." } }),
    async (req, res, next) => {
      res.set("Cache-Control", "no-store");
      try {
        const { user } = await auth(req);
        if (!user?.id) return res.status(401).json({ message: "Your session has expired. Please sign in again." });
        if (!user.isUserVerified || user.isDemo || !["Student", "Instructor"].includes(user.role)) {
          return res.status(403).json({ message: "This account cannot upload onboarding documents." });
        }
        req.uploadUser = user;
        const type = String(req.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
        if (!Object.hasOwn(TYPES, type)) return res.status(415).json({ message: "Use a PDF, JPEG, PNG or WebP file." });
        req.uploadType = type;
        if (active >= 4) return res.status(503).json({ message: "Document storage is busy. Please try again shortly." });
        active += 1;
        let released = false;
        const release = () => { if (!released) { released = true; active -= 1; } };
        res.once("finish", release);
        res.once("close", release);
        next();
      } catch (error) {
        next(error);
      }
    },
    express.raw({ type: () => true, limit: MAX_BYTES, inflate: false }),
    async (req, res) => {
      if (!Buffer.isBuffer(req.body) || !req.body.length || req.body.length > MAX_BYTES) return res.status(400).json({ message: "Select a non-empty document up to 10 MB." });
      if (!matchesFileHeader(req.body, req.uploadType)) return res.status(415).json({ message: "The file content does not match its format. Select a valid PDF or image." });
      if (!env.BUCKET_NAME || !env.AWS_REGION) return res.status(503).json({ message: "Document storage is not configured. Please contact support." });
      const folder = req.uploadUser.role === "Student" ? "students" : "teachers";
      const key = `${folder}/${req.uploadUser.id}/${randomUUID()}.${TYPES[req.uploadType]}`;
      let timer;
      try {
        const request = storage.putObject({ Bucket: env.BUCKET_NAME, Key: key, Body: req.body, ContentType: req.uploadType });
        timer = setTimeout(() => request.abort(), 45_000);
        await request.promise();
        return res.status(201).json({ fileUrl: `https://${env.BUCKET_NAME}.s3.${env.AWS_REGION}.amazonaws.com/${key}` });
      } catch (error) {
        logger.warn("onboarding_document_upload_failed", { code: error?.code || "STORAGE_ERROR", status: error?.statusCode, requestId: req.requestId });
        return res.status(503).json({ message: "Document storage could not accept your file. Please retry or contact support." });
      } finally {
        clearTimeout(timer);
      }
    },
  );
  router.use((error, _req, res, _next) => {
    if (error.type === "entity.too.large") return res.status(413).json({ message: "Documents must be 10 MB or smaller." });
    if (error.status === 415) return res.status(415).json({ message: "Unsupported document encoding." });
    return res.status(503).json({ message: "Document upload could not be completed. Please try again." });
  });
  return router;
}

module.exports = createOnboardingDocumentRouter();
module.exports.createOnboardingDocumentRouter = createOnboardingDocumentRouter;
