const ENDPOINT = "https://api.web3forms.com/submit";

export const web3formsAccessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;

export interface FeedbackPayload {
  name: string;
  email: string;
  message: string;
}

interface Web3FormsResponse {
  success?: boolean;
  message?: string;
}

export async function sendFeedback(payload: FeedbackPayload): Promise<void> {
  if (!web3formsAccessKey) {
    throw new Error("Feedback is not configured yet.");
  }

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: web3formsAccessKey,
        subject: "New feedback from Task Manager",
        from_name: "Task Manager",
        ...payload,
      }),
    });
  } catch {
    throw new Error("Network error. Please check your connection and try again.");
  }

  const result = (await response.json().catch(() => null)) as Web3FormsResponse | null;

  if (!response.ok || !result?.success) {
    throw new Error(result?.message ?? "Something went wrong. Please try again.");
  }
}