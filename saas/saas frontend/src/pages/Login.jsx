import React, { useState } from "react";
import { Card, Label, TextInput, Button, Alert } from "flowbite-react";
import { useNavigate, Link } from "react-router-dom";
import { HiLockClosed, HiUser } from "react-icons/hi";
import API from "../api/apiClient";

export default function Login() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError(null);
  setLoading(true);

  try {
    const res = await API.post("/auth/login/", formData);

    localStorage.setItem("access", res.data.access);
    localStorage.setItem("refresh", res.data.refresh);

    const userRes = await API.get("/users/me/");

    localStorage.setItem("isAdmin",userRes.data.is_staff);
    localStorage.setItem("user_id",userRes.data.id);


    navigate("/dashboard/1");

  } catch (err) {
    console.error(err);

    if (err.response?.status === 401) {
      setError("Invalid username or password.");
    } else {
      setError("Server error. Check backend.");
    }
  } finally {
    setLoading(false);
  }
};
  const inputTheme = {
    field: {
      input: {
        colors: {
          gray: "bg-white border-emerald-100 text-slate-800 placeholder-emerald-200 focus:ring-emerald-500 focus:border-emerald-500",
        },
        sizes: { md: "p-3.5 text-sm" },
      },
    },
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#F1F5F2] relative overflow-hidden font-sans">
      <div className="absolute w-[600px] h-[600px] bg-emerald-200/40 blur-[120px] rounded-full -top-40 -left-40"></div>
      <div className="absolute w-[400px] h-[400px] bg-emerald-100/50 blur-[100px] rounded-full -bottom-20 -right-20"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-200 mb-4 text-white">
            <HiLockClosed className="text-3xl" />
          </div>
          <h1 className="text-3xl font-bold text-emerald-900 tracking-tight mb-2">
            Login
          </h1>
          <p className="text-emerald-700/60 font-medium">
            Access your workspace
          </p>
        </div>

        <Card className="bg-white/80 backdrop-blur-xl border border-white shadow-2xl rounded-[2rem] p-2">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {error && (
              <Alert
                color="failure"
                className="bg-red-50 text-red-600 border border-red-100 rounded-xl text-xs"
              >
                {error}
              </Alert>
            )}

            <div>
              <div className="flex items-center gap-2 mb-2 ml-1">
                <HiUser className="text-emerald-500 text-sm" />
                <Label
                  value="Username"
                  className="text-emerald-800/50 text-[10px] uppercase font-black tracking-widest"
                />
              </div>
              <TextInput
                id="username"
                theme={inputTheme}
                value={formData.username}
                placeholder="Enter username"
                required
                color="gray"
                onChange={handleChange}
              />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2 ml-1">
                <HiLockClosed className="text-emerald-500 text-sm" />
                <Label
                  value="Password"
                  className="text-emerald-800/50 text-[10px] uppercase font-black tracking-widest"
                />
              </div>
              <TextInput
                id="password"
                theme={inputTheme}
                type="password"
                value={formData.password}
                placeholder="••••••••"
                required
                color="gray"
                onChange={handleChange}
              />
            </div>

            <Button
              type="submit"
              isProcessing={loading}
              className="mt-2 bg-emerald-600 hover:bg-emerald-700 border-none h-12 text-md font-bold transition-all shadow-lg shadow-emerald-100 rounded-xl"
            >
              Enter Dashboard
            </Button>

            <div className="mt-2">
              <p className="text-center text-sm text-emerald-800/40">
                New to the mist?{" "}
                <Link
                  to="/register"
                  className="text-emerald-600 hover:text-emerald-700 font-bold decoration-emerald-200 decoration-2 underline-offset-4 hover:underline"
                >
                  Join the team
                </Link>
              </p>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

