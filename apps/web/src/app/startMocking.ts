/** Starts the mock API until the real services exist; set VITE_USE_MOCKS=false to use the real API. */
export const startMocking = async () => {
  if (import.meta.env.VITE_USE_MOCKS === "false") return;
  const { worker } = await import("@/mocks/browser.ts");
  await worker.start({ onUnhandledFrame: "bypass", quiet: true });
};
