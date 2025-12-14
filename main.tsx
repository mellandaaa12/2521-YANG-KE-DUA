
import { createRoot } from "react-dom/client";
import AppWrapper from "./AppWrapper.tsx";
import "./index.css";
import './services/debugHelper'; // Initialize debug helpers globally

createRoot(document.getElementById("root")!).render(<AppWrapper />);
