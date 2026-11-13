import { createQueryClient } from "./createQueryClient.ts";

/** The app's one QueryClient; tests create their own with createQueryClient(). */
export const queryClient = createQueryClient();
