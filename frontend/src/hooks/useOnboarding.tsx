import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export const useOnboarding = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onboardingCompleted = localStorage.getItem("onboarding_completed");
    
    // If not on onboarding page and onboarding not completed, redirect
    if (!onboardingCompleted && location.pathname !== "/onboarding") {
      navigate("/onboarding");
    }
  }, [navigate, location.pathname]);

  return {
    isCompleted: !!localStorage.getItem("onboarding_completed"),
    complete: () => localStorage.setItem("onboarding_completed", "true"),
    reset: () => localStorage.removeItem("onboarding_completed"),
  };
};
