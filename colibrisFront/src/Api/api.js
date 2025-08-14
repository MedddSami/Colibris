/*export const getArticles = async () => {
  try {
    const response = await fetch("http://localhost:5001/articles/", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to fetch articles");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching articles:", error.message);
    return [];
  }
};

export const createArticle = async (formData, token) => {
  try {
    const response = await fetch("http://localhost:5001/articles", {
      method: "POST",
      body: formData,
      headers: {
        Authorization: `Bearer ${token}`,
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
    const response = await fetch(`http://localhost:5001/articles/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to delete article");
    }

    return await response.json();
  } catch (error) {
    console.error("Error deleting article:", error.message);
    throw error;
  }
};

export const updateArticle = async (id, updatedData, token) => {
  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };
    if (!(updatedData instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`http://localhost:5001/articles/${id}`, {
      method: "PATCH",
      body:
        updatedData instanceof FormData
          ? updatedData
          : JSON.stringify(updatedData),
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to update article");
    }

    return (await response.json()).article;
  } catch (error) {
    console.error("Error updating article:", error.message);
    throw error;
  }
};

export const getRefillArticles = async () => {
  try {
    const response = await fetch("http://localhost:5001/refill-articles/", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to fetch refill articles");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching refill articles:", error.message);
    return [];
  }
};

export const createRefillArticle = async (formData, token) => {
  try {
    const response = await fetch("http://localhost:5001/refill-articles", {
      method: "POST",
      body: formData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Create refill article error response:", errorData);
      throw new Error(errorData.message || "Failed to create refill article");
    }

    const data = await response.json();
    return data.article;
  } catch (error) {
    console.error("Error creating refill article:", error);
    throw error;
  }
};

export const deleteRefillArticle = async (id, token) => {
  try {
    const response = await fetch(
      `http://localhost:5001/refill-articles/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to delete refill article");
    }

    await removeFromRefillCart(id, token);
    return await response.json();
  } catch (error) {
    console.error("Error deleting refill article:", error.message);
    throw error;
  }
};

export const updateRefillArticle = async (id, formData, token) => {
  try {
    const response = await fetch(
      `http://localhost:5001/refill-articles/${id}`,
      {
        method: "PATCH",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Update refill article error response:", errorData);
      throw new Error(errorData.message || "Failed to update refill article");
    }

    const data = await response.json();
    return data.article;
  } catch (error) {
    console.error("Error updating refill article:", error);
    throw error;
  }
};

export const removeFromRefillCart = async (articleId, token) => {
  try {
    const response = await fetch(
      `http://localhost:5001/refill-cart/remove/${articleId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || "Failed to remove article from refill cart"
      );
    }

    return await response.json();
  } catch (error) {
    console.error("Error removing article from refill cart:", error.message);
    throw error;
  }
};*/
const BACKEND_URL = "http://localhost:5001";
export const getArticles = async () => {
  try {
    const response = await fetch("http://localhost:5001/articles/", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to fetch articles");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching articles:", error.message);
    return [];
  }
};

export const createArticle = async (formData, token) => {
  try {
    const response = await fetch("http://localhost:5001/articles", {
      method: "POST",
      body: formData,
      headers: {
        Authorization: `Bearer ${token}`,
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
    const response = await fetch(`http://localhost:5001/articles/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to delete article");
    }

    return await response.json();
  } catch (error) {
    console.error("Error deleting article:", error.message);
    throw error;
  }
};

export const updateArticle = async (id, updatedData, token) => {
  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };
    if (!(updatedData instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`http://localhost:5001/articles/${id}`, {
      method: "PATCH",
      body:
        updatedData instanceof FormData
          ? updatedData
          : JSON.stringify(updatedData),
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to update article");
    }

    return (await response.json()).article;
  } catch (error) {
    console.error("Error updating article:", error.message);
    throw error;
  }
};

export const getRefillArticles = async () => {
  try {
    const response = await fetch("http://localhost:5001/refill-articles/", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to fetch refill articles");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching refill articles:", error.message);
    return [];
  }
};

export const createRefillArticle = async (formData, token) => {
  try {
    const response = await fetch(`${BACKEND_URL}/refill-articles`, {
      method: "POST",
      headers: {
        // Remove Content-Type header to let browser set it automatically with boundary
        Authorization: `Bearer ${token}`,
      },
      body: formData, // FormData will be sent as multipart/form-data
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to create refill article");
    }

    const data = await response.json();
    return data.article;
  } catch (error) {
    console.error("Create refill article error:", error);
    throw error;
  }
};

export const deleteRefillArticle = async (id, token) => {
  try {
    const response = await fetch(
      `http://localhost:5001/refill-articles/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to delete refill article");
    }

    await removeFromRefillCart(id, token);
    return await response.json();
  } catch (error) {
    console.error("Error deleting refill article:", error.message);
    throw error;
  }
};

export const updateRefillArticle = async (id, formData, token) => {
  try {
    const response = await fetch(`${BACKEND_URL}/refill-articles/${id}`, {
      method: "PATCH",
      headers: {
        // Remove Content-Type header to let browser set it automatically with boundary
        Authorization: `Bearer ${token}`,
      },
      body: formData, // FormData will be sent as multipart/form-data
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to update refill article");
    }

    const data = await response.json();
    return data.article;
  } catch (error) {
    console.error("Update refill article error:", error);
    throw error;
  }
};

export const removeFromRefillCart = async (articleId, token) => {
  try {
    const response = await fetch(
      `http://localhost:5001/refill-cart/remove/${articleId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || "Failed to remove article from refill cart"
      );
    }

    return await response.json();
  } catch (error) {
    console.error("Error removing article from refill cart:", error.message);
    throw error;
  }
};
