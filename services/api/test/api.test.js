import assert from 'assert';
import http from 'http';
import app from '../src/app.js';
import { initDatabase, User, Category, Document, Project, Chat, Message } from '../src/models/index.js';

// Helper to start server on random port
async function startTestServer() {
  await initDatabase({ force: true });
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const address = server.address();
      const baseUrl = `http://localhost:${address.port}`;
      resolve({ server, baseUrl });
    });
  });
}

// Helper to close server
async function closeServer(server) {
  return new Promise((resolve) => server.close(resolve));
}

// Helper to make requests
async function request(baseUrl, method, path, token, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const options = {
    method,
    headers,
  };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(`${baseUrl}${path}`, options);
  const data = await res.json();
  return { status: res.status, data };
}

// Run tests
async function runTests() {
  const { server, baseUrl } = await startTestServer();
  try {
    // Register admin
    let resp = await request(baseUrl, 'POST', '/api/auth/register', null, { email: 'admin@example.com', password: 'secret', role: 'admin' });
    assert.strictEqual(resp.status, 201);
    const adminToken = resp.data.token;
    assert.ok(adminToken);

    // Register user
    resp = await request(baseUrl, 'POST', '/api/auth/register', null, { email: 'user@example.com', password: 'secret' });
    assert.strictEqual(resp.status, 201);
    const userToken = resp.data.token;
    assert.ok(userToken);

    // Login user
    resp = await request(baseUrl, 'POST', '/api/auth/login', null, { email: 'user@example.com', password: 'secret' });
    assert.strictEqual(resp.status, 200);
    const loginToken = resp.data.token;
    assert.ok(loginToken);

    // Create category as admin
    resp = await request(baseUrl, 'POST', '/api/categories', adminToken, { name: 'General' });
    assert.strictEqual(resp.status, 201);
    const categoryId = resp.data.id;

    // List categories (public)
    resp = await request(baseUrl, 'GET', '/api/categories');
    assert.strictEqual(resp.status, 200);
    assert.ok(Array.isArray(resp.data));
    assert.ok(resp.data.length === 1);

    // User cannot create category
    resp = await request(baseUrl, 'POST', '/api/categories', userToken, { name: 'Secret' });
    assert.strictEqual(resp.status, 403);

    // User creates a project
    resp = await request(baseUrl, 'POST', '/api/projects', userToken, { name: 'My Project' });
    assert.strictEqual(resp.status, 201);
    const projectId = resp.data.id;

    // User uploads a document
    resp = await request(baseUrl, 'POST', '/api/documents', userToken, {
      title: 'Doc1',
      categoryId,
      content: 'This is a test document for chunking. '.repeat(120),
      projectId,
    });
    assert.strictEqual(resp.status, 201);
    const documentId = resp.data.document.id;
    assert.ok(resp.data.chunks.length > 1);

    // User lists documents
    resp = await request(baseUrl, 'GET', '/api/documents', userToken);
    assert.strictEqual(resp.status, 200);
    assert.ok(resp.data.length === 1);

    // Create chat
    resp = await request(baseUrl, 'POST', '/api/chats', userToken, { projectId, title: 'Test Chat' });
    assert.strictEqual(resp.status, 201);
    const chatId = resp.data.id;

    // Query chat
    resp = await request(baseUrl, 'POST', `/api/chats/${chatId}/query`, userToken, { query: 'What is this document about?', categoryId });
    assert.strictEqual(resp.status, 200);
    assert.ok(Array.isArray(resp.data.messages));
    assert.ok(resp.data.messages.length === 2);

    // Admin list users
    resp = await request(baseUrl, 'GET', '/api/admin/users', adminToken);
    assert.strictEqual(resp.status, 200);
    assert.ok(resp.data.length === 2);

    // Admin stats
    resp = await request(baseUrl, 'GET', '/api/admin/stats', adminToken);
    assert.strictEqual(resp.status, 200);
    assert.strictEqual(resp.data.usersCount, 2);
    assert.strictEqual(resp.data.categoriesCount, 1);
    assert.strictEqual(resp.data.documentsCount, 1);
    assert.strictEqual(resp.data.projectsCount, 1);
    assert.strictEqual(resp.data.chatsCount, 1);
    assert.strictEqual(resp.data.messagesCount, 2);

    console.log('All tests passed');
  } finally {
    await closeServer(server);
  }
}

runTests().catch((err) => {
  console.error('Tests failed:', err);
  process.exit(1);
});