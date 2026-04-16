import React, { useState } from "react";
import { Card, Label, TextInput, Select, Button, Alert } from "flowbite-react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { HiUserAdd, HiLockClosed } from "react-icons/hi";

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    
  });

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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

  const selectTheme = {
    field: {
      select: {
        colors: {
          gray: "bg-white border-emerald-100 text-slate-800 focus:ring-emerald-500 focus:border-emerald-500",
        },
        base: "block w-full border disabled:cursor-not-allowed disabled:opacity-50 rounded-xl",
      },
    },
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const validateForm = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address.");
      return false;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!validateForm()) return;

    setLoading(true);
    try {
      const { confirmPassword, ...dataToSend } = formData;
      await axios.post("http://127.0.0.1:8000/api/auth/register/", dataToSend);
      navigate("/login");
    } catch (err) {
     setError(
  err.response?.data?.detail ||
  err.response?.data?.non_field_errors?.[0] ||
  JSON.stringify(err.response?.data) ||
  "Registration failed"
);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#F1F5F2] relative overflow-hidden font-sans">
      <div className="absolute w-[600px] h-[600px] bg-emerald-200/30 blur-[120px] rounded-full -top-40 -right-40"></div>
      <div className="absolute w-[400px] h-[400px] bg-emerald-100/50 blur-[100px] rounded-full -bottom-20 -left-20"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-200 mb-4 text-white">
            <HiUserAdd className="text-3xl" />
          </div>
          <h1 className="text-3xl font-bold text-emerald-900 tracking-tight mb-2">Create Account</h1>
          <p className="text-emerald-700/60 font-medium">Join the Green Mist workspace</p>
        </div>

        <Card className="bg-white/80 backdrop-blur-xl border border-white shadow-2xl rounded-[2rem] p-2">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <Alert color="failure" className="bg-red-50 text-red-600 border border-red-100 rounded-xl text-xs">
                {error}
              </Alert>
            )}

            <div>
              <Label className="text-emerald-800/50 text-[10px] uppercase font-black tracking-widest mb-1 block ml-1">Username</Label>
              <TextInput 
                id="username" 
                theme={inputTheme} 
                value={formData.username}
                placeholder="johndoe" 
                required 
                color="gray" 
                onChange={handleChange} 
              />
            </div>

            <div>
              <Label className="text-emerald-800/50 text-[10px] uppercase font-black tracking-widest mb-1 block ml-1">Email Address</Label>
              <TextInput 
                id="email" 
                theme={inputTheme} 
                type="email" 
                value={formData.email}
                placeholder="name@company.com" 
                required 
                color="gray"
                onChange={handleChange} 
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-emerald-800/50 text-[10px] uppercase font-black tracking-widest mb-1 block ml-1">Password</Label>
                <TextInput 
                  id="password" 
                  theme={inputTheme} 
                  type="password" 
                  placeholder="••••••••" 
                  required 
                  color="gray"
                  onChange={handleChange} 
                />
              </div>
              <div>
                <Label className="text-emerald-800/50 text-[10px] uppercase font-black tracking-widest mb-1 block ml-1">Confirm</Label>
                <TextInput 
                  id="confirmPassword" 
                  theme={inputTheme} 
                  type="password" 
                  placeholder="••••••••" 
                  required 
                  color="gray"
                  onChange={handleChange} 
                />
              </div>
            </div>

       
          

            <Button 
              type="submit" 
              isProcessing={loading} 
              className="mt-2 bg-emerald-600 hover:bg-emerald-700 border-none h-12 text-md font-bold transition-all shadow-lg shadow-emerald-100 rounded-xl"
            >
              Start Building
            </Button>

            <p className="text-center text-sm text-emerald-800/40">
              Already a member?{" "}
              <Link to="/login" className="text-emerald-600 hover:text-emerald-700 font-bold decoration-emerald-200 underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}