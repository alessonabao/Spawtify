import { beforeAll, afterAll, describe, it, expect, vi } from "vitest";
import express from "express";
import request from "supertest";

// ✅ Mock the real S3 generator with a predictable value
vi.mock("../src/scripts/s3.js", () => ({
  generateUploadURL: vi.fn(() => Promise.resolve("https://mock-s3-url.com/fakeupload"))
}));

import s3Routes from "../src/routes/api-s3.js";

let app;

beforeAll(() => {
  app = express();
  app.use("/s3", s3Routes);
});

afterAll(() => {
  // No teardown needed
});

describe("S3 API Route", () => {
  it("GET /s3 - returns a mocked signed upload URL", async () => {
    const res = await request(app).get("/s3").expect(200);
    expect(res.body).toHaveProperty("url");
    expect(res.body.url).toBe("https://mock-s3-url.com/fakeupload");
  });
});
