const { UserInputError } = require("apollo-server-express");
const { Student } = require("../models/User");
const { requireRole } = require("../utils/authorization");
const { getStoredS3Key, getPrivateDocumentUrl } = require("./documentUrlService");

async function ownDocuments(user, StudentModel) {
  const account = requireRole(user, "Student");
  const student = await StudentModel.findById(account.id).select("documents").lean();
  if (!student) throw new UserInputError("Student profile not found");
  return (student.documents || []).filter(doc => doc._id != null);
}

function summary(doc) {
  const date = doc.createdAt ? new Date(doc.createdAt) : null;
  return {
    id: String(doc._id),
    documentType: doc.documentType || "Document",
    status: ["pending", "accepted", "rejected"].includes(doc.status) ? doc.status : "unknown",
    uploadedAt: date && !Number.isNaN(date.getTime()) ? date.toISOString() : null,
  };
}

async function listStudentDocuments(user, { StudentModel = Student } = {}) {
  return (await ownDocuments(user, StudentModel)).map(summary);
}

async function openStudentDocument(user, documentId, { StudentModel = Student, sign = getPrivateDocumentUrl, parseKey = getStoredS3Key } = {}) {
  const documents = await ownDocuments(user, StudentModel);
  const doc = documents.find(item => String(item._id) === String(documentId));
  if (!doc) throw new UserInputError("Document not found");
  const key = parseKey(doc.documentUrl);
  // Never sign arbitrary URLs or objects belonging to another account.
  if (!key || !key.startsWith(`students/${user.id}/`) || key.includes("../")) {
    throw new UserInputError("This document is unavailable. Please contact support.");
  }
  return { id: String(doc._id), url: await sign(doc.documentUrl), isImage: /\.(jpe?g|png|webp)$/i.test(key) };
}

module.exports = { listStudentDocuments, openStudentDocument };
