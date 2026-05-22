"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { signIn, signUp } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/shared/logo";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result =
      mode === "login" ? await signIn(formData) : await signUp(formData);
    setLoading(false);
    if (result?.error) toast.error(result.error);
  }

  return (
    <div className="w-full max-w-md animate-fade-in">
      <div className="mb-8 flex justify-center">
        <Logo />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>
            {mode === "login" ? "Entrar na sua conta" : "Criar conta grátis"}
          </CardTitle>
          <CardDescription>
            {mode === "login"
              ? "Acesse seu painel de agendamentos"
              : "Comece a receber agendamentos em minutos"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="business_name">Nome do negócio</Label>
                  <Input
                    id="business_name"
                    name="business_name"
                    placeholder="Ex: Barbearia do João"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="professional_name">Seu nome</Label>
                  <Input
                    id="professional_name"
                    name="professional_name"
                    placeholder="Ex: João Silva"
                  />
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="seu@email.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                name="password"
                type="password"
                minLength={6}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? "Aguarde..."
                : mode === "login"
                  ? "Entrar"
                  : "Criar conta"}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <>
                Não tem conta?{" "}
                <Link href="/cadastro" className="font-medium text-primary hover:underline">
                  Cadastre-se grátis
                </Link>
              </>
            ) : (
              <>
                Já tem conta?{" "}
                <Link href="/login" className="font-medium text-primary hover:underline">
                  Entrar
                </Link>
              </>
            )}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
