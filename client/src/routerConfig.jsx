import { createBrowserRouter } from "react-router-dom";
import App from "./App";
import LoginPage from "./pages/Login";
import RegisterPage from "./pages/Register";
import ChatPage from "./pages/Chat";
import StyleGuide from "./components/style-guide";

export const routerConfig = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { path: "/", element: <ChatPage /> }, // Home page
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/gostyle", element: <StyleGuide /> },
    ],
  },
]);
