import { handleGeminiRequest } from "../server/geminiHandler.js";

async function readRawBody(req) {
  if (req.body !== undefined) {
    return req.body;
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export default async function handler(req, res) {
  const body = await readRawBody(req);
  const result = await handleGeminiRequest({
    method: req.method,
    headers: req.headers,
    body,
    ip: req.socket?.remoteAddress,
  });

  for (const [key, value] of Object.entries(result.headers)) {
    res.setHeader(key, value);
  }

  res.statusCode = result.status;
  if (result.body === null) {
    res.end();
    return;
  }
  res.end(JSON.stringify(result.body));
}
