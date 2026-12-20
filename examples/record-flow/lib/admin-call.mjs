// Calls the API with the admin token and returns the JSON body, or throws with
// the API's error code so a failed step says what went wrong.
export async function adminCall(config, method, path, body, fetchFn = fetch) {
  const response = await fetchFn(`${config.apiUrl}${path}`, {
    method,
    headers: { Authorization: `Bearer ${config.adminToken}`, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  const parsed = text ? JSON.parse(text) : {};
  if (!response.ok) throw new Error(`${method} ${path} answered ${response.status} ${parsed.code ?? ""}`.trim());
  return parsed;
}
