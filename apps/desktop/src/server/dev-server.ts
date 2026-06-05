import { createServer } from "node:http";
import { app } from "./app";
import { openContextPilotDatabase } from "./database";

const PORT = Number(process.env.CONTEXTPILOT_API_PORT ?? 3030);
const database = openContextPilotDatabase("contextpilot.db");

async function readBody(req: import("node:http").IncomingMessage) {
  const chunks: Buffer[] = [];

  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }

  if (chunks.length === 0) {
    return undefined;
  }

  return Buffer.concat(chunks);
}

function toNodeResponse(response: Response, res: import("node:http").ServerResponse) {
  res.statusCode = response.status;
  response.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });

  if (!response.body) {
    res.end();
    return;
  }

  void response.arrayBuffer().then((buffer) => {
    res.end(Buffer.from(buffer));
  });
}

const server = createServer(async (req, res) => {
  const origin = `http://${req.headers.host ?? `127.0.0.1:${PORT}`}`;
  const url = new URL(req.url ?? "/", origin);
  const init: RequestInit = {
    method: req.method,
    headers: req.headers as HeadersInit,
  };

  if (req.method && !["GET", "HEAD"].includes(req.method)) {
    try {
      const body = await readBody(req);
      const request = new Request(url, {
        ...init,
        body,
      });
      const response = await Promise.resolve(app.fetch(request));
      toNodeResponse(response, res);
    } catch (error) {
      res.statusCode = 500;
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ error: "Local API error", detail: String(error) }));
    }
    return;
  }

  try {
    const response = await Promise.resolve(app.fetch(new Request(url, init)));
    toNodeResponse(response, res);
  } catch (error) {
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "Local API error", detail: String(error) }));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  void database;
  console.log(`ContextPilot local API listening on http://127.0.0.1:${PORT}`);
});
