import axiosClient from "./axiosClinet";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export const signup = async (data, navigate) => {
  const SignUpPath = "/reg-auth/register";

  try {
    const response = await axiosClient.post(SignUpPath, {
      name: data.name,
      email: data.email,
      number: data.number,
      password: data.password,
      location: data.location,
      role: data.role,
    });

    toast.success("Registration successful!");

    return response;
  } catch (error) {
    toast.error("Signup failed. Please try again.");
    console.error("Signup failed", error);
    throw error;
  }
};

export const login = async (data, navigate) => {
  const LoginPath = "/reg-auth/login";
  try {
    const response = await axiosClient.post(LoginPath, {
      email: data.email,
      password: data.password,
    });
    console.log(response);

    const token = response.data.token;

    localStorage.setItem("authToken", token);

    toast.success("Login successful!");
    navigate("/");
    return response;
  } catch (error) {
    toast.error("Login failed. Please try again.");
    console.error("Login failed", error);
    throw error;
  }
};

export const forgetPassword = async (email, navigate) => {
  const ForgetPassword = "/reg-auth/send-reset-code";
  try {
    const response = await axiosClient.post(ForgetPassword, {
      email: email,
    });
    console.log(response);
    navigate("/verify-code");
    return response;
  } catch (error) {
    throw error;
  }
};
export const verifyResetCode = async (data, navigate) => {
  const SendCode = "/reg-auth/verify-reset-code";
  try {
    const response = await axiosClient.post(SendCode, {
      email: data.email,
      resetCode: data.resetCode,
      newPassword: data.newPassword,
    });
    navigate("/login");
    toast.success("Code verified! Password updated.");
    return response;
  } catch (error) {
    console.error("Signup failed", error);
    throw error;
  }
};
