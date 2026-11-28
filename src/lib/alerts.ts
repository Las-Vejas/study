// Phase-end alerts in the browser: a short chime (Web Audio, no file needed)
// and a system notification when the user has allowed them.

let ctx: AudioContext | null = null;

/** Call from a click handler so browsers allow sound later. */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {}
}

export function playChime() {
  try {
    ctx ??= new AudioContext();
    const start = ctx.currentTime + 0.02;
    [880, 1175, 1568].forEach((freq, i) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const t = start + i * 0.22;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(t);
      osc.stop(t + 0.55);
    });
  } catch {}
}

export function notificationsSupported() {
  return typeof window !== "undefined" && "Notification" in window;
}

export async function requestNotifications(): Promise<NotificationPermission | "unsupported"> {
  if (!notificationsSupported()) return "unsupported";
  return Notification.requestPermission();
}

/** Shows a notification through the service worker when there is one (needed on Android and installed iOS apps). */
export async function notify(title: string, body: string) {
  if (!notificationsSupported() || Notification.permission !== "granted") return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification(title, { body, icon: "/icons/icon-192.png", tag: "study-timer" });
      return;
    }
  } catch {}
  try {
    new Notification(title, { body, icon: "/icons/icon-192.png", tag: "study-timer" });
  } catch {}
}
