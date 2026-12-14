import "@fontsource/berkshire-swash/latin-400.css";
import "@fontsource/alegreya/latin-400.css";
import "@fontsource/alegreya-sans/latin-400.css";
import "@fontsource/alegreya-sans/latin-500.css";
import "@fontsource/alegreya-sans/latin-700.css";
import "@fontsource/caveat/latin-600.css";
import "@fontsource/parisienne/latin-400.css";
import "./styles/index.css";
import "./styles/tree.css";
import "./styles/envelopes.css";
import "./styles/letters.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
