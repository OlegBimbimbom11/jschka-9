import { createNavigation } from "./Navigation.js";

export function createHeader({ version = "v9.0", activeSection, cartUnits, userName, isLoggedIn, isAdmin, onNavigate }) {
  const header = document.createElement("header");
  header.className = "page-header";

  const title = document.createElement("h1");
  title.textContent = "Online Shopping ";

  const verSpan = document.createElement("span");
  verSpan.className = "version";
  verSpan.textContent = version;
  title.appendChild(verSpan);

  const nav = createNavigation({ activeSection, cartUnits, userName, isLoggedIn, isAdmin, onNavigate });
  header.append(title, nav);
  return header;
}