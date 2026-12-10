const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { createOnboardingDocumentRouter } = require("./onboardingDocuments.routes");

test("onboarding upload uses private authenticated role prefixes and rejects invalid requests", async () => {
  const writes = [];
  let failStorage = false;
  const storage = { putObject(params) { writes.push(params); return { abort() {}, async promise() { if (failStorage) throw Object.assign(new Error("denied"), { code: "AccessDenied" }); } }; } };
  const auth = async req => ({ user: req.headers.authorization === "Bearer student" ? { id: "student-1", role: "Student", isUserVerified: true } : req.headers.authorization === "Bearer instructor" ? { id: "instructor-1", role: "Instructor", isUserVerified: true } : req.headers.authorization === "Bearer demo" ? { id: "demo-1", role: "Student", isUserVerified: true, isDemo: true } : null });
  const app = express();
  app.use("/onboarding/documents", createOnboardingDocumentRouter({ auth, storage, env: { BUCKET_NAME: "private-docs", AWS_REGION: "eu-central-1" } }));
  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  const url = `http://127.0.0.1:${server.address().port}/onboarding/documents`;
  const upload = (token, body = Buffer.from("%PDF-1.7"), type = "application/pdf") => fetch(url, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": type }, body });
  try {
    assert.equal((await upload("unknown")).status, 401);
    assert.equal((await upload("demo")).status, 403);
    assert.equal((await upload("student", Buffer.from("invalid"))).status, 415);
    assert.equal((await upload("student", Buffer.from("invalid"), "text/plain")).status, 415);
    assert.equal(writes.length, 0);
    const student = await upload("student");
    assert.equal(student.status, 201);
    assert.match((await student.json()).fileUrl, /^https:\/\/private-docs\.s3\.eu-central-1\.amazonaws\.com\/students\/student-1\/.+\.pdf$/);
    const instructor = await upload("instructor", Buffer.from([255, 216, 255, 224]), "image/jpeg");
    assert.equal(instructor.status, 201);
    assert.match(writes[1].Key, /^teachers\/instructor-1\/.+\.jpg$/);
    assert.equal(writes[0].ACL, undefined);
    failStorage = true;
    assert.equal((await upload("student")).status, 503);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
