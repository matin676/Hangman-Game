import { handleGeminiRequest } from "../../server/geminiHandler.js";

export const handler = async (event) => {
  let rawBody = event.body || "";
  if (event.isBase64Encoded && rawBody) {
    rawBody = Buffer.from(rawBody, "base64").toString("utf8");
  }

  const result = await handleGeminiRequest({
    method: event.httpMethod,
    headers: event.headers || {},
    body: rawBody,
    ip: event.headers?.["x-nf-client-connection-ip"],
  });

  return {
    statusCode: result.status,
    headers: result.headers,
    body: result.body === null ? "" : JSON.stringify(result.body),
  };
};
