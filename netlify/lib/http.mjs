export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export const error = (message, status = 400) => json({ error: message }, status);

export async function body(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}
