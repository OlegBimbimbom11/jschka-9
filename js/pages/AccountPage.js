import { createButton } from "../components/Button.js";
import { createFormField } from "../components/FormField.js";
import { createNotification } from "../components/Notification.js";

export function renderAccountPage(container, {
  isLoggedIn, profile, ordersCount, isAdmin,
  regMsg, loginMsg, googleMsg, adminMsg,
  onRegister, onLogin, onLogout, onToggleAdmin, onMountGoogle,
}) {
  container.textContent = "";

  const heading = document.createElement("h2");
  heading.textContent = "Личный кабинет";
  container.appendChild(heading);

  let googleContainer = null;

  if (!isLoggedIn) {
    const guestBox = document.createElement("div");
    guestBox.id = "guest-box";

    const regRow = document.createElement("div");
    regRow.className = "grid grid-two";

    const manualCol = document.createElement("section");
    manualCol.className = "card auth-card";

    const regTitle = document.createElement("h3");
    regTitle.textContent = "Регистрация";

    const regForm = document.createElement("form");
    regForm.id = "register-form";
    regForm.noValidate = true;

    const nameField = createFormField({ id: "reg-name", label: "Имя", required: true });
    const emailField = createFormField({ id: "reg-email", label: "Email", type: "email", required: true });
    const btnReg = createButton({ text: "Зарегистрироваться", variant: "primary", type: "submit" });

    regForm.append(nameField.container, emailField.container, btnReg);
    regForm.addEventListener("submit", (e) => {
      e.preventDefault();
      onRegister({
        name: nameField.input.value,
        email: emailField.input.value,
        emailValid: emailField.input.checkValidity(),
      });
    });

    const regNotification = createNotification({
      id: "register-message",
      text: regMsg.text,
      type: regMsg.isError ? "error" : "success",
    });

    manualCol.append(regTitle, regForm, regNotification);

    const googleCol = document.createElement("section");
    googleCol.className = "card auth-card";

    const googleTitle = document.createElement("h3");
    googleTitle.textContent = "Или через Google";

    googleContainer = document.createElement("div");
    googleContainer.id = "google-btn-container";
    googleContainer.className = "external-auth";

    const googleNotification = createNotification({
      id: "google-message",
      text: googleMsg.text,
      type: googleMsg.isError ? "error" : "success",
    });

    googleCol.append(googleTitle, googleContainer, googleNotification);
    regRow.append(manualCol, googleCol);

    const loginForm = document.createElement("form");
    loginForm.id = "login-form";
    loginForm.className = "section-block";
    loginForm.noValidate = true;

    const loginTitle = document.createElement("h3");
    loginTitle.textContent = "Вход";

    const loginEmailField = createFormField({
      id: "login-email", label: "Email", type: "email", autocomplete: "off",
    });
    const btnLogin = createButton({ text: "Войти", variant: "primary", type: "submit" });

    loginForm.append(loginTitle, loginEmailField.container, btnLogin);
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      onLogin(loginEmailField.input.value);
    });

    const loginNotification = createNotification({
      id: "login-message",
      text: loginMsg.text,
      type: loginMsg.isError ? "error" : "success",
    });
    loginForm.appendChild(loginNotification);

    guestBox.append(regRow, loginForm);
    container.appendChild(guestBox);
  } else {
    const userBox = document.createElement("div");
    userBox.id = "user-box";

    const info = document.createElement("p");
    info.id = "user-info";
    info.className = "pre-line";
    info.textContent = `Имя: ${profile.name}\nEmail: ${profile.email}`;

    const count = document.createElement("p");
    count.id = "user-orders-count";
    count.textContent = ordersCount > 0 ? `Оформлено заказов: ${ordersCount}` : "У вас пока нет заказов";

    const btnLogout = createButton({ text: "Выйти", variant: "secondary", onClick: onLogout });
    btnLogout.id = "btn-logout";

    userBox.append(info, count, btnLogout);
    container.appendChild(userBox);
  }

  const adminBlock = document.createElement("section");
  adminBlock.className = "section-block";

  const adminTitle = document.createElement("h3");
  adminTitle.textContent = "Режим администратора";

  const btnAdmin = createButton({
    text: isAdmin ? "Выключить режим администратора" : "Режим администратора",
    variant: "secondary",
    onClick: onToggleAdmin,
  });
  btnAdmin.id = "btn-admin-toggle";

  const adminNotification = createNotification({
    id: "admin-mode-message",
    text: adminMsg.text,
    type: adminMsg.isError ? "error" : "success",
  });

  adminBlock.append(adminTitle, btnAdmin, adminNotification);
  container.appendChild(adminBlock);

  if (googleContainer && typeof onMountGoogle === "function") {
    onMountGoogle(googleContainer);
  }
}
