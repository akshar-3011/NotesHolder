const API_BASE = "http://localhost:3001/api";

const handleResponse = async (response) => {
  if (!response.ok) {
    let message = "Request failed";
    try {
      const body = await response.json();
      message = body.error || JSON.stringify(body);
    } catch {
      message = await response.text().catch(() => "Request failed");
    }
    throw new Error(message);
  }
  return response.json();
};

export const fetchSubjects = async () => {
  const response = await fetch(`${API_BASE}/subjects`);
  return handleResponse(response);
};

export const fetchNotes = async () => {
  const response = await fetch(`${API_BASE}/notes`);
  return handleResponse(response);
};

export const createNote = async (note) => {
  const response = await fetch(`${API_BASE}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(note),
  });
  return handleResponse(response);
};

export const updateNote = async (note) => {
  const response = await fetch(`${API_BASE}/notes/${note.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(note),
  });
  return handleResponse(response);
};

export const deleteNote = async (id) => {
  const response = await fetch(`${API_BASE}/notes/${id}`, {
    method: "DELETE",
  });
  return handleResponse(response);
};

export const createSubject = async (subject) => {
  const response = await fetch(`${API_BASE}/subjects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(subject),
  });
  return handleResponse(response);
};

export const fetchStats = async () => {
  const response = await fetch(`${API_BASE}/stats`);
  return handleResponse(response);
};
