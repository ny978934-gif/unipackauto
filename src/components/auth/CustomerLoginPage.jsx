import { useNavigate } from "react-router-dom";
import AuthModal from "./AuthModal";

export default function CustomerLoginPage() {
  const navigate = useNavigate();
  return (
    <AuthModal
      isOpen
      defaultTab="login"
      onClose={() => navigate("/", { replace: true })}
    />
  );
}
