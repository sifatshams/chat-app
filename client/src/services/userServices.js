const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '');

// parse api response safely
const parseResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || data.error || `Request failed (${response.status})`,
    );
  }

  return data;
};

// login and generate user sig
export const loginAndGenerateUserSig = async (userId, nickName = '') => {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_URL is not configured.');
  }

  const response = await fetch(`${API_BASE_URL}/api/users/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userId: userId.trim(),
      nickName: nickName.trim(),
    }),
  });

  return parseResponse(response);
};

// search users from mongodb
export const searchUsers = async (query) => {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_URL is not configured.');
  }

  const searchQuery = query.trim();

  if (!searchQuery) {
    return { success: true, count: 0, users: [] };
  }

  const response = await fetch(
    `${API_BASE_URL}/api/users/search?q=${encodeURIComponent(searchQuery)}`,
  );

  return parseResponse(response);
};
