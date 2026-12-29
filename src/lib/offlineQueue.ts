export interface QueuedMutation {
  id: string;
  path: string;
  method: "POST";
  body: Record<string, unknown>;
  label: string;
  createdAt: string;
}

const QUEUE_KEY = "lilly_offline_mutation_queue";

export function getOfflineQueue(): QueuedMutation[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueuedMutation[]) : [];
  } catch {
    return [];
  }
}

export function enqueueMutation(mutation: Omit<QueuedMutation, "id" | "createdAt">): QueuedMutation {
  const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const item: QueuedMutation = {
    ...mutation,
    id,
    body: { ...mutation.body, client_mutation_id: id },
    createdAt: new Date().toISOString(),
  };
  const queue = getOfflineQueue();
  queue.push(item);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  return item;
}

export function removeQueuedMutation(id: string): void {
  const next = getOfflineQueue().filter((item) => item.id !== id);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(next));
}
