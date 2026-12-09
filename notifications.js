(() => {
  const VAPID = "BB_Fu3sDjaWVePfYfSzc-FKs_8mJEeZXyS3rb2v6dXO92tIXtQEokApfyG2ahm3_0Jy-oGgGja-2qBOCXYbM4VU";

  function setup() {
    const profile = document.getElementById("profile");
    if (!profile || document.getElementById("pushPanel")) return;

    const panel = document.createElement("div");
    panel.id = "pushPanel";
    panel.className = "panel";
    panel.style.marginTop = "12px";

    panel.innerHTML = `
      <h3>Notificações</h3>
      <p>Receba lembretes do My Training.</p>
      <button id="enablePush">Ativar notificações</button>
      <button id="testPush">Testar notificação</button>
      <p id="pushStatus"></p>
    `;

    profile.appendChild(panel);

    const status = document.getElementById("pushStatus");

    document.getElementById("enablePush").onclick = async () => {
      try {
        if (!("Notification" in window)) {
          throw new Error("No iPhone, adicione o aplicativo à Tela de Início.");
        }

        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
          throw new Error("Permissão não concedida.");
        }

        const sdk = await import(
          "https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging.js"
        );

        if (!(await sdk.isSupported())) {
          throw new Error("Notificações não suportadas neste dispositivo.");
        }

        const app = window.trainingFirebaseApp;
        const registration = await navigator.serviceWorker.ready;
        const messaging = sdk.getMessaging(app);

        const token = await sdk.getToken(messaging, {
          vapidKey: VAPID,
          serviceWorkerRegistration: registration
        });

        if (!token) {
          throw new Error("Não foi possível registrar o dispositivo.");
        }

        localStorage.setItem("myTrainingPushToken", token);

        status.textContent = "Notificações ativadas!";

        sdk.onMessage(messaging, payload => {
          registration.showNotification(
            payload.notification?.title || "My Training",
            {
              body: payload.notification?.body || "Hora do seu treino!"
            }
          );
        });

      } catch (error) {
        status.textContent = error.message;
      }
    };

    document.getElementById("testPush").onclick = async () => {
      try {
        if (Notification.permission !== "granted") {
          throw new Error("Ative as notificações primeiro.");
        }

        const registration = await navigator.serviceWorker.ready;

        await registration.showNotification("My Training", {
          body: "Tudo pronto! Hora de evoluir.",
          tag: "training-test"
        });

        status.textContent = "Notificação de teste enviada.";
      } catch (error) {
        status.textContent = error.message;
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup);
  } else {
    setup();
  }
})();
