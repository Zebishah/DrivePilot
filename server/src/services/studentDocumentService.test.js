const test = require("node:test");
const assert = require("node:assert/strict");
const { listStudentDocuments, openStudentDocument } = require("./studentDocumentService");

const student = { id: "student-1", role: "Student" };
const docs = [
  { _id: "doc-1", documentType: "ID Card", status: "accepted", createdAt: new Date("2026-01-01"), documentUrl: "students/student-1/id.png" },
  { _id: "doc-2", documentType: "Driving License", status: "pending", documentUrl: "students/student-2/license.pdf" },
];
const deps = {
  StudentModel: { findById(id) { assert.equal(id, student.id); return { select() { return this; }, async lean() { return { documents: docs }; } }; } },
  parseKey: value => value,
  sign: async value => "https://signed.example/" + value,
};

test("student document list contains metadata only, not private links", async () => {
  const result = await listStudentDocuments(student, deps);
  assert.equal(result.length, 2);
  assert.deepEqual(result[0], { id: "doc-1", documentType: "ID Card", status: "accepted", uploadedAt: "2026-01-01T00:00:00.000Z" });
  assert.equal(result[1].uploadedAt, null);
});

test("only a student's own stored documents can be signed", async () => {
  assert.deepEqual(await openStudentDocument(student, "doc-1", deps), { id: "doc-1", url: "https://signed.example/students/student-1/id.png", isImage: true });
  await assert.rejects(() => openStudentDocument(student, "doc-2", deps), /unavailable/);
  await assert.rejects(() => openStudentDocument(student, "unknown", deps), /not found/);
  await assert.rejects(() => openStudentDocument({ id: "teacher-1", role: "Instructor" }, "doc-1", deps), /Not authorized/);
  await assert.rejects(() => listStudentDocuments(null, deps), /Not authenticated/);
});
