// The API URL can be changed with VITE_API_URL in client/.env.
const API_ROOT = `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/tasks`;

// This helper sends one request and turns API or network problems into readable errors.
async function request(path = '', options = {}) {
  let response;

  try {
    response = await fetch(`${API_ROOT}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Can’t reach the Daymark API. Check that the server is running.');
  }

  // A response with no tasks or a delete response can still contain an error.
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'The request could not be completed.');
  }

  // DELETE requests return no JSON data, so they need no response.json() call.
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// Each function maps a task action to the correct HTTP method.
export const tasksApi = {
  list: () => request(),
  create: (task) => request('', {
    method: 'POST',
    body: JSON.stringify(task),
  }),
  update: (id, task) => request(`/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(task),
  }),
  remove: (id) => request(`/${id}`, {
    method: 'DELETE',
  }),
};
