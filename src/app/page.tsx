import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Check,
  MessageCircle,
  Smartphone,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Zap,
    title: "Configure em minutos",
    description:
      "Cadastre seus serviços, horários e compartilhe seu link. Sem complicação.",
  },
  {
    icon: Smartphone,
    title: "Mobile-first",
    description:
      "Seus clientes agendam pelo celular em poucos toques. Interface limpa e rápida.",
  },
  {
    icon: MessageCircle,
    title: "Pronto para WhatsApp",
    description:
      "Estrutura preparada para confirmações e lembretes automáticos via Evolution API.",
  },
  {
    icon: Calendar,
    title: "Sem conflitos",
    description:
      "Horários calculados automaticamente. Nada de agendar em cima de outro cliente.",
  },
];

const professions = [
  "Barbeiros",
  "Tatuadores",
  "Manicures",
  "Estéticas",
  "Personal trainers",
  "Psicólogos",
  "Dentistas",
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo />
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/login">Entrar</Link>
            </Button>
            <Button asChild>
              <Link href="/cadastro">Começar grátis</Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm text-muted-foreground">
          <MessageCircle className="h-4 w-4 text-primary" />
          Feito para quem atende pelo WhatsApp
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          Agendamento online{" "}
          <span className="text-primary">simples</span> para pequenos negócios
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
          Compartilhe um link, receba agendamentos e organize sua agenda. Sem
          sistema complicado — só o que você precisa.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/cadastro">
              Criar conta grátis
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/login">Já tenho conta</Link>
          </Button>
        </div>
        <div className="mt-12 flex flex-wrap justify-center gap-2">
          {professions.map((p) => (
            <span
              key={p}
              className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground"
            >
              {p}
            </span>
          ))}
        </div>
      </section>

      <section className="border-t bg-card py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">
            Tudo que você precisa, nada que você não precisa
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border bg-background p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold">Como funciona</h2>
          <ol className="mt-12 space-y-8 text-left">
            {[
              "Crie sua conta em menos de 1 minuto",
              "Configure serviços e horários de atendimento",
              "Compartilhe seu link no WhatsApp, Instagram ou bio",
              "Receba agendamentos automaticamente",
            ].map((step, i) => (
              <li key={step} className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <div>
                  <p className="font-medium">{step}</p>
                </div>
                <Check className="ml-auto h-5 w-5 shrink-0 text-emerald-500 opacity-0 sm:opacity-100" />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold">
            Comece a receber agendamentos hoje
          </h2>
          <p className="mt-4 opacity-90">
            Grátis para começar. Sem cartão de crédito.
          </p>
          <Button
            size="lg"
            variant="secondary"
            className="mt-8"
            asChild
          >
            <Link href="/cadastro">
              Criar minha página de agendamento
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} AgendaZap — Agendamento simples para o Brasil
      </footer>
    </div>
  );
}
