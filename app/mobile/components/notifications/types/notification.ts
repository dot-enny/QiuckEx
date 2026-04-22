export type NotificationCategory = "Payments" | "Escrows" | "System";

export interface Notification {
  id: string; // txHash, pagingToken, or uuid
  category: NotificationCategory;
  title: string;
  message: string;
  receivedAt: number; // epoch ms
  read: boolean;
  metadata?: Record<string, any>;
}

/** @deprecated Use Notification instead */
export interface PaymentNotification extends Notification {
  amount?: string;
  asset?: string;
  sender?: string;
}
