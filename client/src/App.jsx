"use client";

import { useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

export default function App() {
  const user = useSelector((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Define public routes that don't require authentication
    const publicRoutes = ["/login", "/register"];
    const isPublicRoute = publicRoutes.includes(location.pathname);

    console.log("App.jsx - User state:", user);
    console.log("App.jsx - Current path:", location.pathname);
    console.log("App.jsx - Is public route:", isPublicRoute);

    // If user is not logged in and trying to access protected route
    if (!user) {
      if (!isPublicRoute) {
        console.log("App.jsx - No user, redirecting to login");
        navigate("/login", { replace: true });
      } else {
        console.log("App.jsx - No user, but on public route, staying");
      }
    } else {
      console.log("App.jsx - User exists:", user.username);
      // If user is logged in and trying to access login/register, redirect to home
      if (location.pathname === "/login" || location.pathname === "/register") {
        console.log("App.jsx - User logged in, redirecting to home");
        navigate("/", { replace: true });
      } else {
        console.log("App.jsx - User logged in, staying on current route");
      }
    }
  }, [user, navigate, location.pathname]);

  return (
    <div className="min-h-dvh">
      <Outlet />
    </div>
  );
}
