import { AppShell } from "@/components/shell/AppShell";
import { StoreProvider } from "@/components/state/store";

export default function HomePage() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
