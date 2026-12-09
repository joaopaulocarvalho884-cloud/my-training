(() => {
  const VAPID = "BB_Fu3sDjaWVePfYfSzc-FKs_8mJEeZXyS3rb2v6dXO92tIXtQEokApfyG2ahm3_0Jy-oGgGja-2qBOCXYbM4VU";

  function setup() {
    const profile = document.getElementById("profile");
    if (!profile || document.getElementById("pushPanel")) return;

    const panel = document.createElement("div");
    panel.id = "pushPanel";
    panel.className = "panel";

    panel.innerHTML = `
      <style>
        #pushPanel {
          margin-top: 12px;
        }
        #pushPanel .push-btn {
          width: 100%;
          padding: 13px;
          margin: 6px 0;
          border: none;
          border-radius: 12px;
          background: #dc2626;
          color: white;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
        }
        #pushPanel .push-secondary {
          background: transparent;
          border: 1px solid #dc2626;
          color: inherit;
        }
        #pushPanel .push-section {
          padding: 16px 0;
          border-top: 1px solid rgba(128,128,128,.25);
        }
        #pushPanel input[type="time"],
        #pushPanel select {
          width: 100%;
          box-sizing: border-box;
          padding: 12px;
          margin: 8px 0;
          border-radius: 10px;
          border: 1px solid #7775;
          background: transparent;
          color: inherit;
          font-size: 16px;
        }
        #pushPanel .push-days {
          display: flex;
          gap: 5px;
          margin: 12px 0;
        }
        #pushPanel .push-day {
          flex: 1;
          min-width: 0;
          padding: 10px 0;
          border-radius: 10px;
          border: 1px solid #7775;
          background: transparent;
          color: inherit;
        }
        #pushPanel .push-day.active {
          background: #dc2626;
          color: white;
          border-color: #dc2626;
        }
        #pushPanel input[type="checkbox"] {
          accent-color: #dc2626;
        }
        #pushPanel label {
          display: block;
          margin: 8px 0;
        }
      </style>

      <h3>🔔 Notificações</h3>
      <p>Personalize seus lembretes.</p>

      <button class="push-btn" id="enablePush">
        Ativar notificações
      </button>

      <button class="push-btn push-secondary" id="testPush">
        Testar notificação
      </button>

      <div class="push-section">
        <h3>🏋️ Lembrete de treino</h3>

        <label>
          <input type="checkbox" id="workoutEnabled">
          Ativar lembretes de treino
        </label>

        <p>Dias da semana</p>

        <div class="push-days">
          ${["D","S","T","Q","Q","S","S"].map((day,i) =>
            `<button type="button" class="push-day" data-day="${i}">${day}</button>`
          ).join("")}
        </div>

        <label>Horário do treino</label>
        <input type="time" id="workoutTime" value="18:00">
      </div>

      <div class="push-section">
        <h3>💧 Hidratação</h3>

        <label>
          <input type="checkbox" id="waterEnabled">
          Ativar lembretes de água
        </label>

        <label>Intervalo dos lembretes</label>

        <select id="waterInterval">
          <option value="30">A cada 30 minutos</option>
          <option value="60">A cada 1 hora</option>
          <option value="120" selected>A cada 2 horas</option>
          <option value="180">A cada 3 horas</option>
        </select>

        <label>Início dos lembretes</label>
        <input type="time" id="waterStart" value="08:00">

        <label>Fim dos lembretes</label>
        <input type="time" id="waterEnd" value="22:00">
      </div>

      <button class="push-btn" id="savePush">
        Salvar preferências
      </button>

      <p id="pushStatus" role="status"></p>
    `;

    profile.appendChild(panel);

    const el = id => document.getElementById(id);
    const status = el("pushStatus");

    let selectedDays = [1,2,3,4,5];

    function renderDays() {
      panel.querySelectorAll(".push-day").forEach(button => {
        const active = selectedDays.includes(Number(button.dataset.day));
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    }

    panel.querySelectorAll(".push-day").forEach(button => {
      button.onclick = () => {
        const day = Number(button.dataset.day);

        selectedDays = selectedDays.includes(day)
          ? selectedDays.filter(d => d !== day)
          : [...selectedDays, day];

        renderDays();
      };
    });

    try {
      const saved = JSON.parse(
        localStorage.getItem("myTrainingReminderPrefs") || "null"
      );

      if (saved) {
        selectedDays = saved.days || selectedDays;
        el("workoutEnabled").checked = !!saved.workoutEnabled;
        el("workoutTime").value = saved.workoutTime || "18:00";
        el("waterEnabled").checked = !!saved.waterEnabled;
        el("waterInterval").value = saved.waterInterval || "120";
        el("waterStart").value = saved.waterStart || "08:00";
        el("waterEnd").value = saved.waterEnd || "22:00";
      }
    } catch(error) {}

    renderDays();

    el("enablePush").onclick = async () => {
      try {
        if (!("Notification" in window)) {
          throw new Error("Adicione o aplicativo à Tela de Início.");
        }

        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
          throw new Error("Permissão não concedida.");
        }

        const sdk = await import(
          "https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging.js"
        );

        if (!(await sdk.isSupported())) {
          throw new Error("Dispositivo não suportado.");
        }

        const registration = await navigator.serviceWorker.ready;

        const messaging = sdk.getMessaging(
          window.trainingFirebaseApp
        );

        const token = await sdk.getToken(messaging, {
          vapidKey: VAPID,
          serviceWorkerRegistration: registration
        });

        if (!token) {
          throw new Error("Não foi possível registrar o dispositivo.");
        }

        localStorage.setItem("myTrainingPushToken", token);

        status.textContent = "Notificações ativadas!";
        el("enablePush").textContent = "✓ Notificações ativadas";

      } catch(error) {
        status.textContent = error.message;
      }
    };

    el("testPush").onclick = async () => {
      try {
        if (!("Notification" in window) ||
            Notification.permission !== "granted") {
          throw new Error("Ative as notificações primeiro.");
        }

        const registration = await navigator.serviceWorker.ready;

        await registration.showNotification("My Training", {
          body: "Tudo pronto! Hora de evoluir.",
          tag: "training-test"
        });

        status.textContent = "Notificação de teste enviada.";

      } catch(error) {
        status.textContent = error.message;
      }
    };

    el("savePush").onclick = () => {
      const prefs = {
        workoutEnabled: el("workoutEnabled").checked,
        workoutTime: el("workoutTime").value,
        days: selectedDays,
        waterEnabled: el("waterEnabled").checked,
        waterInterval: el("waterInterval").value,
        waterStart: el("waterStart").value,
        waterEnd: el("waterEnd").value,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      };

      if (prefs.workoutEnabled &&
          (!prefs.days.length || !prefs.workoutTime)) {
        status.textContent = "Selecione os dias e o horário do treino.";
        return;
      }

      if (prefs.waterEnabled &&
          (!prefs.waterStart || !prefs.waterEnd ||
           prefs.waterStart >= prefs.waterEnd)) {
        status.textContent = "Confira os horários de hidratação.";
        return;
      }

      localStorage.setItem(
        "myTrainingReminderPrefs",
        JSON.stringify(prefs)
      );

      status.textContent = "✓ Preferências salvas neste dispositivo!";
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup);
  } else {
    setup();
  }
})();
async function connectReminderCloud() {
  const app = window.trainingFirebaseApp;
  if (!app) return;

  const authSdk = await import(
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js"
  );

  const dbSdk = await import(
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js"
  );

  const auth = authSdk.getAuth(app);
  const db = dbSdk.getFirestore(app);

  const button = document.getElementById("savePush");
  const status = document.getElementById("pushStatus");

  if (!button || !status) return;

  const originalSave = button.onclick;

  button.onclick = async () => {
    originalSave();

    if (!status.textContent.startsWith("✓")) return;

    try {
      const user = auth.currentUser;

      if (!user) {
        throw new Error("Entre na sua conta primeiro.");
      }

      const token = localStorage.getItem(
        "myTrainingPushToken"
      );

      if (!token) {
        throw new Error("Ative as notificações primeiro.");
      }

      const prefs = JSON.parse(
        localStorage.getItem("myTrainingReminderPrefs")
      );

      status.textContent = "Salvando na sua conta...";

      await dbSdk.setDoc(
        dbSdk.doc(db, "reminders", user.uid),
        {
          ...prefs,
          token: token,
          updatedAt: dbSdk.serverTimestamp()
        },
        { merge: true }
      );

      status.textContent =
        "✓ Preferências salvas na sua conta!";

    } catch (error) {
      status.textContent =
        "Erro ao sincronizar: " + error.message;
    }
  };
}

setTimeout(() => {
  connectReminderCloud().catch(console.error);
}, 1500);
