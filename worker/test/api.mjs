// Prueba de integración: recorre la API real (local o publicada) y limpia lo que crea.
// Uso: npm run test:api -- [URL de la API] [origen permitido]
import assert from "node:assert/strict";

const API = (process.argv[2] ?? "http://localhost:8787").replace(/\/+$/, "");
const ORIGIN = process.argv[3] ?? "http://localhost:5173";

async function call(method, path, body, headers = {}) {
  const response = await fetch(API + path, {
    method,
    headers: { Origin: ORIGIN, ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, headers: response.headers, data: text ? JSON.parse(text) : null };
}

const created = [];
const check = async (name, run) => {
  await run();
  console.log(`ok  ${name}`);
};

try {
  await check("la API responde y tiene acceso a D1", async () => {
    const { status, data } = await call("GET", "/api/health");
    assert.equal(status, 200);
    assert.equal(data.status, "ok");
  });

  await check("crea una carta extensa conservando párrafos y acentos", async () => {
    const content = `Querida familia:\n\n${"Me haría ilusión un café, ñandúes y 🎁. ".repeat(100).trim()}\n\n¡Feliz Navidad!`;
    const { status, data } = await call("POST", "/api/letters", { participant_name: "  Prueba   Automática ", content });
    assert.equal(status, 201);
    created.push(data.letter.id);
    assert.match(data.letter.id, /^[0-9a-f-]{36}$/);
    assert.equal(data.letter.participant_name, "Prueba Automática");
    assert.equal(data.letter.content, content);
  });

  await check("lista y consulta la carta", async () => {
    const list = await call("GET", "/api/letters");
    assert.ok(list.data.letters.some((letter) => letter.id === created[0]));
    const one = await call("GET", `/api/letters/${created[0]}`);
    assert.equal(one.status, 200);
  });

  await check("edita nombre y texto sin cambiar fecha ni diseño", async () => {
    const before = (await call("GET", `/api/letters/${created[0]}`)).data.letter;
    const { status, data } = await call("PUT", `/api/letters/${created[0]}`, {
      participant_name: "Prueba Editada",
      content: "Unas medias.",
    });
    assert.equal(status, 200);
    assert.equal(data.letter.content, "Unas medias.");
    assert.equal(data.letter.created_at, before.created_at);
    assert.equal(data.letter.design_variant, before.design_variant);
    assert.ok(data.letter.updated_at > before.updated_at);
  });

  await check("rechaza datos vacíos, excesivos o mal formados", async () => {
    const post = async (body) => (await call("POST", "/api/letters", body)).status;
    assert.equal(await post({ participant_name: " ", content: "Hola" }), 400);
    assert.equal(await post({ participant_name: "Ana", content: " \n " }), 400);
    assert.equal(await post({ participant_name: "Ana", content: "a".repeat(5001) }), 400);
    assert.equal(await post({ participant_name: "a".repeat(61), content: "Hola" }), 400);
    assert.equal(await post(null), 400);
    const plain = await fetch(`${API}/api/letters`, { method: "POST", body: "hola" });
    assert.equal(plain.status, 415);
    await plain.body?.cancel();
  });

  await check("CORS solo admite el sitio configurado", async () => {
    const allowed = await call("GET", "/api/letters");
    assert.equal(allowed.headers.get("access-control-allow-origin"), ORIGIN);
    const other = await call("GET", "/api/letters", undefined, { Origin: "https://otro-sitio.example" });
    assert.equal(other.headers.get("access-control-allow-origin"), null);
  });

  await check("elimina la carta de forma permanente", async () => {
    const id = created.pop();
    assert.equal((await call("DELETE", `/api/letters/${id}`)).status, 204);
    assert.equal((await call("GET", `/api/letters/${id}`)).status, 404);
    assert.equal((await call("DELETE", `/api/letters/${id}`)).status, 404);
  });

  console.log("\nTodas las pruebas de la API pasaron.");
} finally {
  for (const id of created) await call("DELETE", `/api/letters/${id}`);
}
