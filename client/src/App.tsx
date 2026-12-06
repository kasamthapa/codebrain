import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./pages/Home";
import ChatPage from "./pages/ChatPage";

// A data router (not <BrowserRouter>) is what makes the viewTransition navigations work.
const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/chat", element: <ChatPage /> },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
