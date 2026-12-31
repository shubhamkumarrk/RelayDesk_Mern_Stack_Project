import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../app.js";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

let mongo;
beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret-that-is-long-enough";
  process.env.CLIENT_URL = "http://localhost:5173";
  mongo = await MongoMemoryServer.create();
  await connectDB(mongo.getUri());
});
afterEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map(c => c.deleteMany({})));
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("Authentication API", () => {
  test("registers first user as admin and returns session cookie", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Test Admin", email: "admin@example.com", password: "password123"
    });
    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe("admin");
    expect(response.headers["set-cookie"][0]).toContain("relaydesk_token=");
  });

  test("rejects weak passwords", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Test User", email: "user@example.com", password: "123"
    });
    expect(response.status).toBe(400);
  });

  test("rejects invalid credentials", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "missing@example.com", password: "password123"
    });
    expect(response.status).toBe(401);
  });
});
