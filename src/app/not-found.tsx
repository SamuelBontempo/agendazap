import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="mt-2 text-muted-foreground">Página não encontrada</p>
      <Button className="mt-6" asChild>
        <Link href="/">Voltar ao início</Link>
      </Button>
    </div>
  );
}
