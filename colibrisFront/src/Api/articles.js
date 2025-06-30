import axiosClient from "./axiosClient";

export const getArticles = async () => {
  try {
    const response = await axiosClient.get("/articles/");

    console.log("articles:", response.data.users);
    return response.data;
  } catch (error) {
    console.error(
      "Error fetching users:",
      error.response?.data || error.message
    );
    return [];
  }
};

export const createArticle = async (formData, token) => {
  try {
    const response = await fetch("http://localhost:5001/articles", {
      method: "POST",
      body: formData, // Keep body as `FormData`
      headers: {
        Authorization: `Bearer ${token}`, // Remove Content-Type
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to create article");
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating article:", error);
    throw error;
  }
};

export const deleteArticle = async (id, token) => {
  try {
    const response = await axiosClient.delete(`/articles/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("Article deleted:", response.data.message);
    return response.data;
  } catch (error) {
    console.error(
      "Error deleting article:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const updateArticle = async (id, updatedData, token) => {
  try {
    const response = await axiosClient.patch(`/articles/${id}`, updatedData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Article updated:", response.data.article);
    return response.data.article;
  } catch (error) {
    console.error(
      "Error updating article:",
      error.response?.data || error.message
    );
    throw error;
  }
};
