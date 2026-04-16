import { useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import API from "../api/apiClient";

export default function InvitePage() {
  const { token } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const join = async () => {
      const res = await API.post("/projects/join-by-token/", { token });
      navigate(`/dashboard/${res.data.project_id}`);
    };
    join();
  }, []);

  return <p>Joining...</p>;
}