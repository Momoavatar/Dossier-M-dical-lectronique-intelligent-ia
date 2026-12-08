import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

const HomeRedirect = () => {
  const { email, roleName } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!email) {
      navigate("/login");
      return;
    }

    // If logged in but roleName not yet resolved, wait until it is set
    if (!roleName) {
      return;
    }

    if (roleName === "MEDECIN") {
      navigate("/user/consultation");
    } else {
      navigate("/welcome");
    }
  }, [email, roleName, navigate]);
  return null;
};

export default HomeRedirect;
