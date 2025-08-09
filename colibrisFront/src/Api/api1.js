/*import axios from "axios";

const API_URL = "http://localhost:5001";

export const getPacks = async () => {
  const response = await axios.get(`${API_URL}/packs`);
  return response.data;
};

export const getDisplayedPacks = async () => {
  const response = await axios.get(`${API_URL}/packs/displayed`);
  return response.data;
};

export const createPack = async (pack, token) => {
  const formData = new FormData();
  for (const key in pack) {
    formData.append(key, pack[key]);
  }
  const response = await axios.post(`${API_URL}/packs`, formData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const updatePack = async (id, pack, token) => {
  const formData = new FormData();
  for (const key in pack) {
    formData.append(key, pack[key]);
  }
  const response = await axios.put(`${API_URL}/packs/${id}`, formData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const deletePack = async (id, token) => {
  const response = await axios.delete(`${API_URL}/packs/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const purchasePack = async (packId, token) => {
  console.log("Purchasing pack with ID:", packId, "Token:", token);
  try {
    const response = await axios.post(
      `${API_URL}/packs/purchase/${packId}`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Purchase pack API error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getPendingPurchases = async (token) => {
  const response = await axios.get(`${API_URL}/packs/pending-purchases`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const grantPackAccess = async (userId, packId, token) => {
  const response = await axios.post(
    `${API_URL}/packs/grant-access/${userId}/${packId}`,
    {},
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
};

export const checkShopAccess = async (token) => {
  const response = await axios.get(`${API_URL}/packs/check-access`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const getRefillArticles = async () => {
  const response = await axios.get(`${API_URL}/refill-articles`);
  return response.data;
};

export const createRefillArticle = async (formData, token) => {
  const response = await axios.post(`${API_URL}/refill-articles`, formData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const updateRefillArticle = async (id, formData, token) => {
  const response = await axios.put(
    `${API_URL}/refill-articles/${id}`,
    formData,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
};

export const deleteRefillArticle = async (id, token) => {
  const response = await axios.delete(`${API_URL}/refill-articles/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const getArticles = async () => {
  const response = await axios.get(`${API_URL}/articles`);
  return response.data;
};*/
import axios from "axios";

const API_URL = "http://localhost:5001";

export const getPacks = async () => {
  const response = await axios.get(`${API_URL}/packs`);
  return response.data;
};

export const getDisplayedPacks = async () => {
  const response = await axios.get(`${API_URL}/packs/displayed`);
  return response.data;
};

export const createPack = async (pack, token) => {
  const formData = new FormData();
  for (const key in pack) {
    formData.append(key, pack[key]);
  }
  const response = await axios.post(`${API_URL}/packs`, formData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const updatePack = async (id, pack, token) => {
  const formData = new FormData();
  for (const key in pack) {
    formData.append(key, pack[key]);
  }
  const response = await axios.put(`${API_URL}/packs/${id}`, formData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const deletePack = async (id, token) => {
  const response = await axios.delete(`${API_URL}/packs/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const purchasePack = async (packId, purchaseData, token) => {
  console.log(
    "Purchasing pack with ID:",
    packId,
    "Data:",
    purchaseData,
    "Token:",
    token
  );
  try {
    const response = await axios.post(
      `${API_URL}/packs/purchase/${packId}`,
      {
        ...purchaseData,
        deliveryOption: purchaseData.deliveryOption || "custom",
      }, // Ensure deliveryOption
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Purchase pack API error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getPendingPurchases = async (token) => {
  const response = await axios.get(`${API_URL}/packs/pending-purchases`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const grantPackAccess = async (userId, packId, token) => {
  const response = await axios.post(
    `${API_URL}/packs/grant-access/${userId}/${packId}`,
    {},
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
};

export const deletePackPurchase = async (userId, packId, token) => {
  try {
    const response = await axios.delete(
      `${API_URL}/packs/purchase/${userId}/${packId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Delete pack purchase API error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const checkShopAccess = async (token) => {
  const response = await axios.get(`${API_URL}/packs/check-access`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const getRefillArticles = async () => {
  const response = await axios.get(`${API_URL}/refill-articles`);
  return response.data;
};

export const createRefillArticle = async (formData, token) => {
  const response = await axios.post(`${API_URL}/refill-articles`, formData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const updateRefillArticle = async (id, formData, token) => {
  const response = await axios.put(
    `${API_URL}/refill-articles/${id}`,
    formData,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
};

export const deleteRefillArticle = async (id, token) => {
  const response = await axios.delete(`${API_URL}/refill-articles/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const getArticles = async () => {
  const response = await axios.get(`${API_URL}/articles`);
  return response.data;
};

export const getBadgeCriteria = async (token) => {
  const response = await fetch(`http://localhost:5001/admin/badge-criteria`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
};

export const updateBadgeCriteria = async (criteria, token) => {
  const response = await fetch(`http://localhost:5001/admin/badge-criteria`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(criteria),
  });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
};
