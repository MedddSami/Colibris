import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./BlogDetails.css";

const BlogDetails = () => {
  const { id } = useParams(); // Get blog ID from URL
  const [blog, setBlog] = useState(null); // Store blog data
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const response = await axios.get(`http://localhost:5001/blogs/${id}`);
        setBlog(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching blog:", error);
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  const toggleContent = () => setIsOpen(!isOpen);

  if (loading) return <p>Loading...</p>;
  if (!blog) return <p>Blog not found.</p>;

  return (
    <div className="blog-details">
      <h2>{blog.title}</h2>
      <p>{new Date(blog.createdAt).toDateString()}</p>{" "}
      {/* Display created date */}
      <p>{blog.cont}</p> {/* Full content of the blog */}
      <img src={`http://localhost:5001/${blog.image}`} alt={blog.title} />
      <p className={`blog-content ${isOpen ? "open" : "closed"}`}>
        {isOpen ? blog.cont : blog.cont.slice(0, 150) + "..."}
      </p>
      <button className="btn-view-more" onClick={toggleContent}>
        {isOpen ? "Voir moins" : "Voir plus"}
      </button>
    </div>
  );
};

export default BlogDetails;
