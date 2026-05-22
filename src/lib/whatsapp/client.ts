/**
 * Integração futura com Evolution API
 * @see https://doc.evolution-api.com/
 */

export interface WhatsAppMessage {
  to: string;
  message: string;
}

export interface WhatsAppConfig {
  apiUrl: string;
  apiKey: string;
  instanceName: string;
}

export class WhatsAppClient {
  private config: WhatsAppConfig | null = null;

  constructor() {
    const apiUrl = process.env.EVOLUTION_API_URL;
    const apiKey = process.env.EVOLUTION_API_KEY;
    const instanceName = process.env.EVOLUTION_INSTANCE_NAME;

    if (apiUrl && apiKey && instanceName) {
      this.config = { apiUrl, apiKey, instanceName };
    }
  }

  get isConfigured(): boolean {
    return this.config !== null;
  }

  /** Envia mensagem de confirmação de agendamento */
  async sendBookingConfirmation(params: {
    phone: string;
    businessName: string;
    serviceName: string;
    dateTime: string;
    customerName: string;
  }): Promise<{ success: boolean; error?: string }> {
    const message = `Olá ${params.customerName}! ✅\n\nSeu agendamento em *${params.businessName}* foi confirmado:\n\n📋 ${params.serviceName}\n📅 ${params.dateTime}\n\nQualquer dúvida, responda esta mensagem.`;

    return this.send({ to: params.phone, message });
  }

  /** Envia lembrete antes do atendimento */
  async sendReminder(params: {
    phone: string;
    businessName: string;
    serviceName: string;
    dateTime: string;
    customerName: string;
  }): Promise<{ success: boolean; error?: string }> {
    const message = `Olá ${params.customerName}! 👋\n\nLembrete do seu agendamento em *${params.businessName}*:\n\n📋 ${params.serviceName}\n📅 ${params.dateTime}\n\nTe esperamos!`;

    return this.send({ to: params.phone, message });
  }

  private async send(
    payload: WhatsAppMessage
  ): Promise<{ success: boolean; error?: string }> {
    if (!this.config) {
      return {
        success: false,
        error: "Evolution API não configurada. Defina as variáveis de ambiente.",
      };
    }

    try {
      const response = await fetch(
        `${this.config.apiUrl}/message/sendText/${this.config.instanceName}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: this.config.apiKey,
          },
          body: JSON.stringify({
            number: payload.to,
            text: payload.message,
          }),
        }
      );

      if (!response.ok) {
        const text = await response.text();
        return { success: false, error: text };
      }

      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Erro desconhecido",
      };
    }
  }
}

export const whatsapp = new WhatsAppClient();
