const API_BASE_URL = import.meta.env.VITE_API_URL;

export const loginAndGenerateUserSig = async (userId, nickName) => {
  try {
    const res = await fetch(`${API_BASE_URL}/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'applicaton/json',
      },
      body: JSON.stringify({ userId, nickName }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }
    return data;
    // oxlint-disable-next-line no-useless-catch
  } catch (error) {
    throw error;
  }
};
