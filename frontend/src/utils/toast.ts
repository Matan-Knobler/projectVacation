// A tiny toast system: any code can call toast("Saved"), and the <Toaster />
// mounted in App shows it for a few seconds.
export type ToastKind = "success" | "error";

export const toast = (message: string, kind: ToastKind = "success") => {
  window.dispatchEvent(new CustomEvent("app-toast", { detail: { message, kind } }));
};
