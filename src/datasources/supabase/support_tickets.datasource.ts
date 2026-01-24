/**
 * Support Tickets Datasource (Logging-only)
 *
 * NOTE: Per product decision there is NO `soporte_tickets` table in production.
 * All support ticket submissions are logged for now (no DB migration will be run).
 * This datasource provides a logging-only implementation suitable for local/dev
 * usage: it returns a mocked ticket object on create and logs a warning for
 * retrieval/update operations.
 */

export interface SupportTicket {
  id: number;
  userId: number;
  category: string | null;
  subject: string;
  message: string;
  status: "pendiente" | "en_progreso" | "resuelto" | "cerrado";
  createdAt: string;
  updatedAt: string;
}

export interface CreateSupportTicketDTO {
  userId: number;
  category?: string;
  subject: string;
  message: string;
}

export const SupportTicketsDatasource = {
  /**
   * Log the ticket and return a mocked ticket object (no DB writes)
   */
  async create(dto: CreateSupportTicketDTO): Promise<SupportTicket> {
    // Log the ticket for later inspection (server-side logging or analytics can pick this up)
    // Keep logs in a consistent shape to simplify debugging.
    const now = new Date().toISOString();
    const mocked: SupportTicket = {
      id: Date.now(),
      userId: dto.userId,
      category: dto.category ?? null,
      subject: dto.subject,
      message: dto.message,
      status: "pendiente",
      createdAt: now,
      updatedAt: now,
    };

    // Use console.warn so logs are noticeable in environments
    console.warn("[SupportTicketsDatasource] Logged ticket (no DB):", mocked);

    // Optionally: send to an external logging/monitoring service here

    return mocked;
  },

  /**
   * Retrieval is not supported (DB not present) — return empty list and log
   */
  async getByUserId(_userId: number): Promise<SupportTicket[]> {
    console.warn(
      "[SupportTicketsDatasource] getByUserId called but support tickets DB is not available. Returning empty list.",
    );
    return [];
  },

  /**
   * Return null for getById and log a warning
   */
  async getById(_id: number): Promise<SupportTicket | null> {
    console.warn(
      "[SupportTicketsDatasource] getById called but support tickets DB is not available. Returning null.",
    );
    return null;
  },

  /**
   * Update is not supported
   */
  async updateStatus(_id: number, _status: SupportTicket["status"]) {
    throw new Error(
      "SupportTicketsDatasource.updateStatus is not implemented: support tickets are logged only",
    );
  },
};
