import assert from "node:assert/strict";
import { once } from "node:events";
import { Readable } from "node:stream";
import test from "node:test";
import axios from "axios";
import express from "express";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import fs from "fs";
import User from "../models/User.js";
import Generation from "../models/Generation.js";
import authRoutes from "../routes/authRoutes.js";
import generateRoutes from "../routes/generateRoutes.js";
import historyRoutes from "../routes/historyRoutes.js";

process.env.JWT_SECRET = "test-only-jwt-secret-that-is-never-used-outside-tests";
process.env.NODE_ENV = "test";

const originalUserMethods = {
  findOne: User.findOne,
  findById: User.findById,
  create: User.create,
};
const originalGenerationMethods = {
  findOne: Generation.findOne,
  create: Generation.create,
};

function createQuery(value) {
  return {
    select: async () => value,
    lean: async () => value,
    then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
  };
}

function installModelStubs(t) {
  const users = [];
  let nextId = 1;
  let generationRecord = null;
  let createdGeneration = null;
  const generationQueries = [];

  User.findOne = (filter) => createQuery(
    users.find((user) => user.email === filter.email) || null
  );
  User.findById = (id) => createQuery(
    users.find((user) => user._id === String(id)) || null
  );
  User.create = async (data) => {
    const user = {
      _id: `507f1f77bcf86cd7994390${String(nextId++).padStart(2, "0")}`,
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      profilePicture: "",
    };
    users.push(user);
    return user;
  };
  Generation.findOne = (filter) => {
    generationQueries.push(filter);
    const matches = generationRecord &&
      generationRecord._id === String(filter._id) &&
      generationRecord.userId === String(filter.userId);
    return createQuery(matches ? generationRecord : null);
  };
  Generation.create = async (record) => {
    createdGeneration = record;
    return record;
  };

  t.after(() => {
    User.findOne = originalUserMethods.findOne;
    User.findById = originalUserMethods.findById;
    User.create = originalUserMethods.create;
    Generation.findOne = originalGenerationMethods.findOne;
    Generation.create = originalGenerationMethods.create;
  });

  return {
    users,
    generationQueries,
    setGenerationRecord: (record) => { generationRecord = record; },
    getCreatedGeneration: () => createdGeneration,
  };
}

async function startTestServer(t, application) {
  const app = application || express();
  if (!application) {
    app.use(express.json());
    app.use(cookieParser());
    app.use("/api/auth", authRoutes);
    app.use("/api/generate", generateRoutes);
    app.use("/api/history", historyRoutes);
  }
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

test("the application handles credentialed CORS preflights before API middleware", async (t) => {
  const previousFrontendUrl = process.env.FRONTEND_URL;
  const frontendOrigin = "https://imagine3d-ai-frontend.vercel.app";
  process.env.FRONTEND_URL = `  ${frontendOrigin}///  `;
  t.after(() => {
    if (previousFrontendUrl === undefined) delete process.env.FRONTEND_URL;
    else process.env.FRONTEND_URL = previousFrontendUrl;
  });

  const { default: app } = await import("../app.js");
  const baseUrl = await startTestServer(t, app);
  for (const [path, method] of [
    ["/api/auth/login", "POST"],
    ["/api/auth/me", "GET"],
  ]) {
    const response = await fetch(`${baseUrl}${path}`, {
      method: "OPTIONS",
      headers: {
        Origin: frontendOrigin,
        "Access-Control-Request-Method": method,
        "Access-Control-Request-Headers": "content-type,authorization",
      },
    });

    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), frontendOrigin);
    assert.equal(response.headers.get("access-control-allow-credentials"), "true");
    assert.ok(response.headers.get("access-control-allow-methods").includes(method));
    assert.equal(
      response.headers.get("access-control-allow-headers"),
      "Content-Type,Authorization"
    );
  }

  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { Origin: frontendOrigin, "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(login.status, 422);
  assert.equal(login.headers.get("access-control-allow-origin"), frontendOrigin);
  assert.equal(login.headers.get("access-control-allow-credentials"), "true");

  const me = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Origin: frontendOrigin },
  });
  assert.equal(me.status, 401);
  assert.equal(me.headers.get("access-control-allow-origin"), frontendOrigin);
  assert.equal(me.headers.get("access-control-allow-credentials"), "true");

  const rejectedOrigin = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Origin: "https://untrusted.example" },
  });
  assert.equal(rejectedOrigin.status, 403);
});

async function postJson(url, body, cookie) {
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  });
}

test("registration validates input, hashes passwords, rejects duplicates, and logs in", async (t) => {
  const { users } = installModelStubs(t);
  const baseUrl = await startTestServer(t);

  const invalid = await postJson(`${baseUrl}/api/auth/register`, {
    name: "Test User",
    email: "not-an-email",
    password: "Weak",
  });
  assert.equal(invalid.status, 422);

  const weakPassword = await postJson(`${baseUrl}/api/auth/register`, {
    name: "Test User",
    email: "weak@example.com",
    password: "WeakPass1",
  });
  assert.equal(weakPassword.status, 422);

  const registration = await postJson(`${baseUrl}/api/auth/register`, {
    name: "  Test User  ",
    email: "  TEST@example.com ",
    password: "StrongPass1!",
  });
  assert.equal(registration.status, 201);
  const registrationBody = await registration.json();
  assert.equal(registrationBody.user.name, "Test User");
  assert.equal(registrationBody.user.email, "test@example.com");
  assert.equal("passwordHash" in registrationBody.user, false);
  assert.match(registration.headers.get("set-cookie"), /HttpOnly/i);
  assert.match(registration.headers.get("set-cookie"), /SameSite=Lax/i);
  assert.equal(users.length, 1);
  assert.notEqual(users[0].passwordHash, "StrongPass1!");
  assert.equal(await bcrypt.compare("StrongPass1!", users[0].passwordHash), true);

  const duplicate = await postJson(`${baseUrl}/api/auth/register`, {
    name: "Another User",
    email: "test@example.com",
    password: "StrongPass1!",
  });
  assert.equal(duplicate.status, 409);

  const wrongPassword = await postJson(`${baseUrl}/api/auth/login`, {
    email: "test@example.com",
    password: "WrongPass1!",
  });
  assert.equal(wrongPassword.status, 401);

  const login = await postJson(`${baseUrl}/api/auth/login`, {
    email: "TEST@example.com",
    password: "StrongPass1!",
  });
  assert.equal(login.status, 200);
  assert.equal((await login.json()).user.id, users[0]._id);
});

test("production authentication cookies are secure and first-party", async (t) => {
  installModelStubs(t);
  const originalNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  t.after(() => {
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
  });
  const baseUrl = await startTestServer(t);

  const registration = await postJson(`${baseUrl}/api/auth/register`, {
    name: "Production Cookie User",
    email: "production-cookie@example.com",
    password: "StrongPass1!",
  });

  assert.equal(registration.status, 201);
  assert.match(registration.headers.get("set-cookie"), /HttpOnly/i);
  assert.match(registration.headers.get("set-cookie"), /Secure/i);
  assert.match(registration.headers.get("set-cookie"), /SameSite=Lax/i);
});

test("login restores /me and authorizes generation with its session cookie", async (t) => {
  installModelStubs(t);
  const baseUrl = await startTestServer(t);
  const registration = await postJson(`${baseUrl}/api/auth/register`, {
    name: "Session User",
    email: "session@example.com",
    password: "StrongPass1!",
  });
  assert.equal(registration.status, 201);

  const login = await postJson(`${baseUrl}/api/auth/login`, {
    email: "session@example.com",
    password: "StrongPass1!",
  });
  assert.equal(login.status, 200);
  assert.match(login.headers.get("set-cookie"), /HttpOnly/i);
  const cookie = login.headers.get("set-cookie").split(";")[0];

  const me = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } });
  assert.equal(me.status, 200);
  assert.equal((await me.json()).user.email, "session@example.com");

  const protectedGeneration = await fetch(`${baseUrl}/api/generate`, { method: "POST" });
  assert.equal(protectedGeneration.status, 401);

  const authenticatedGeneration = await fetch(`${baseUrl}/api/generate`, {
    method: "POST",
    headers: { Cookie: cookie },
  });
  assert.equal(authenticatedGeneration.status, 400);

  const logout = await postJson(`${baseUrl}/api/auth/logout`, {});
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get("set-cookie"), /Expires=/i);
  const anonymousMe = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(anonymousMe.status, 401);
});

test("generation forwards an authenticated multipart image to the configured AI service", async (t) => {
  const { getCreatedGeneration } = installModelStubs(t);
  const baseUrl = await startTestServer(t);
  const registration = await postJson(`${baseUrl}/api/auth/register`, {
    name: "Generator",
    email: "generator@example.com",
    password: "StrongPass1!",
  });
  const cookie = registration.headers.get("set-cookie").split(";")[0];
  const user = (await registration.json()).user;
  const jobId = "550e8400-e29b-41d4-a716-446655440000";
  const originalAxiosPost = axios.post;
  const originalAIServiceUrl = process.env.AI_SERVICE_URL;
  let forwardedContentType;
  let forwardedBody;
  process.env.AI_SERVICE_URL = "https://ai-service.example/";
  axios.post = async (url, form, options) => {
    assert.equal(url, "https://ai-service.example/generate");
    forwardedContentType = options.headers["content-type"];
    forwardedBody = form._streams.filter((part) => typeof part === "string").join("");
    for (const part of form._streams) part?.destroy?.();
    return { data: { job_id: jobId, glb_path: `/output/${jobId}/mesh.glb` } };
  };
  t.after(() => {
    axios.post = originalAxiosPost;
    if (originalAIServiceUrl === undefined) delete process.env.AI_SERVICE_URL;
    else process.env.AI_SERVICE_URL = originalAIServiceUrl;
  });

  const form = new FormData();
  form.append("image", new Blob(["test-image"], { type: "image/png" }), "sample.png");
  const response = await fetch(`${baseUrl}/api/generate`, {
    method: "POST",
    headers: { Cookie: cookie },
    body: form,
  });

  assert.equal(response.status, 200);
  assert.match(forwardedContentType, /^multipart\/form-data; boundary=/);
  assert.match(forwardedBody, /name="image"; filename="sample\.png"/);
  assert.match(forwardedBody, /Content-Type: image\/png/);
  assert.equal(getCreatedGeneration().userId, user.id);
  assert.equal((await response.json()).glb_url, `https://ai-service.example/output/${jobId}/mesh.glb`);
});

test("historical generation metadata is restricted to its owning user", async (t) => {
  const { generationQueries, setGenerationRecord } = installModelStubs(t);
  const baseUrl = await startTestServer(t);
  const first = await postJson(`${baseUrl}/api/auth/register`, {
    name: "Owner",
    email: "owner@example.com",
    password: "StrongPass1!",
  });
  const firstCookie = first.headers.get("set-cookie").split(";")[0];
  const firstUser = (await first.json()).user;
  const second = await postJson(`${baseUrl}/api/auth/register`, {
    name: "Other",
    email: "other@example.com",
    password: "StrongPass1!",
  });
  const secondCookie = second.headers.get("set-cookie").split(";")[0];

  const generationId = "507f1f77bcf86cd799439099";
  setGenerationRecord({
    _id: generationId,
    userId: firstUser.id,
    jobId: "550e8400-e29b-41d4-a716-446655440000",
    glbPath: "/output/550e8400-e29b-41d4-a716-446655440000/mesh.glb",
    originalImageName: "test.png",
  });

  const ownerResponse = await fetch(`${baseUrl}/api/history/${generationId}`, {
    headers: { Cookie: firstCookie },
  });
  assert.equal(ownerResponse.status, 200);

  const otherResponse = await fetch(`${baseUrl}/api/history/${generationId}`, {
    headers: { Cookie: secondCookie },
  });
  assert.equal(otherResponse.status, 404);
  assert.equal(generationQueries.at(-1).userId !== firstUser.id, true);
});

test("historical GLBs proxy to the AI service only for the owning user", async (t) => {
  const { setGenerationRecord } = installModelStubs(t);
  const baseUrl = await startTestServer(t);
  const registration = await postJson(`${baseUrl}/api/auth/register`, {
    name: "Model Owner",
    email: "model-owner@example.com",
    password: "StrongPass1!",
  });
  const cookie = registration.headers.get("set-cookie").split(";")[0];
  const user = (await registration.json()).user;
  const otherRegistration = await postJson(`${baseUrl}/api/auth/register`, {
    name: "Other User",
    email: "other-model-user@example.com",
    password: "StrongPass1!",
  });
  const otherCookie = otherRegistration.headers.get("set-cookie").split(";")[0];
  const generationId = "507f1f77bcf86cd799439098";
  const jobId = "550e8400-e29b-41d4-a716-446655440000";
  setGenerationRecord({
    _id: generationId,
    userId: user.id,
    jobId,
    glbPath: `/output/${jobId}/mesh.glb`,
    originalImageName: "model.png",
  });

  const originalExistsSync = fs.existsSync;
  const originalAxiosGet = axios.get;
  const originalAIServiceUrl = process.env.AI_SERVICE_URL;
  const requestedUrls = [];
  fs.existsSync = () => false;
  axios.get = async (url) => {
    requestedUrls.push(url);
    return { data: Readable.from([Buffer.from("glb-data")]) };
  };
  process.env.AI_SERVICE_URL = "https://ai-service.example/";
  t.after(() => {
    fs.existsSync = originalExistsSync;
    axios.get = originalAxiosGet;
    if (originalAIServiceUrl === undefined) delete process.env.AI_SERVICE_URL;
    else process.env.AI_SERVICE_URL = originalAIServiceUrl;
  });

  const unauthorized = await fetch(`${baseUrl}/api/history/${generationId}/model`);
  assert.equal(unauthorized.status, 401);
  const otherUser = await fetch(`${baseUrl}/api/history/${generationId}/model`, {
    headers: { Cookie: otherCookie },
  });
  assert.equal(otherUser.status, 404);
  assert.equal(requestedUrls.length, 0);

  const model = await fetch(`${baseUrl}/api/history/${generationId}/model`, {
    headers: { Cookie: cookie },
  });
  assert.equal(model.status, 200);
  assert.equal(await model.text(), "glb-data");
  assert.match(model.headers.get("content-disposition"), /^inline;/);

  const download = await fetch(`${baseUrl}/api/history/${generationId}/download`, {
    headers: { Cookie: cookie },
  });
  assert.equal(download.status, 200);
  assert.equal(await download.text(), "glb-data");
  assert.match(download.headers.get("content-disposition"), /^attachment;/);
  assert.deepEqual(requestedUrls, [
    `https://ai-service.example/output/${jobId}/mesh.glb`,
    `https://ai-service.example/output/${jobId}/mesh.glb`,
  ]);
});
