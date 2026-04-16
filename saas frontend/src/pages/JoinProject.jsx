import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Spinner, Card } from "flowbite-react";
import API from "../api/apiClient";

export default function JoinProject() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [status, setStatus] = useState("processing");

  useEffect(() => {
    const performJoin = async () => {
      try {
        const response = await API.get(`/projects/${id}/join/`);
        
        if (response.status === 200) {
          setStatus("success");
          setTimeout(() => {
            navigate("/backlog");
          }, 2000);
        }
      } catch (err) {
        console.error("Join error:", err);
        setStatus("error");
        setTimeout(() => {
          navigate("/login");
        }, 3000);
      }
    };

    if (id) {
      performJoin();
    }
  }, [id, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0b0f1a]">
      <Card className="max-w-sm bg-[#111827] border-gray-800">
        <div className="flex flex-col items-center pb-10 pt-10 text-center">
          {status === "processing" && (
            <>
              <Spinner size="xl" className="mb-4" />
              <h5 className="mb-1 text-xl font-medium text-white">Joining Project...</h5>
              <span className="text-sm text-gray-400">Syncing your profile with the team.</span>
            </>
          )}

          {status === "success" && (
            <>
              <div className="mb-4 bg-green-500 rounded-full p-3">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h5 className="mb-1 text-xl font-medium text-white">Welcome to the Team!</h5>
              <span className="text-sm text-gray-400">Redirecting you to the Backlog...</span>
            </>
          )}

          {status === "error" && (
            <>
              <div className="mb-4 bg-red-500 rounded-full p-3">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h5 className="mb-1 text-xl font-medium text-white">Oops! Access Denied.</h5>
              <span className="text-sm text-gray-400">
                You might need to log in or the link has expired.
              </span>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}