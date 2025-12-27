import axios, { AxiosRequestConfig, Method } from "axios";

interface ApiResponse<T = any> {
  status: number;
  ok: boolean;
  data: T;
  [key: string]: any;
}

export async function apiClient<T = any>(
  method: Method,
  endpoint?: string,
  body?: any,
  isFormData: boolean = false
): Promise<ApiResponse<T>> {
  const baseUrl = "http://localhost:3030";

  const url = `${baseUrl}${endpoint || ""}`;

  const token = localStorage.getItem("token");

  const headers: Record<string, string> = {
    "Content-Type": isFormData ? "multipart/form-data" : "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const config: AxiosRequestConfig = {
    method,
    url,
    headers,
    withCredentials: true,
    data: body,
  };

  try {
    const response = await axios(config);

    return {
      status: response.status,
      ok: response.status >= 200 && response.status < 300,
      data: response.data,
      ...response.data,
    };
  } catch (err: any) {
    console.error("Axios error:", err.message);

    if (err.response?.data?.message) {
      throw new Error(err.response.data.message);
    }

    throw err;
  }
}

export async function streamChat(
  message: string,
  conversation: Array<{ role: string; content: string }>,
  url: string,
  onChunk: (content: string) => void,
  onError?: (error: string) => void,
  onComplete?: () => void
) {
  const baseUrl = "http://localhost:3030";
  const token = localStorage.getItem("token");

  try {
    const response = await fetch(`${baseUrl}/api/chat/message`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify({ message, conversation, url }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("No reader available");
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.trim().startsWith("data: ")) {
          const data = line.trim().slice(6);
          if (data === "[DONE]") {
            onComplete?.();
            return;
          }
          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              onChunk(parsed.content);
            }
            if (parsed.error) {
              onError?.(parsed.error);
              return;
            }
          } catch (e) {
            console.error("Failed to parse SSE data:", e);
          }
        }
      }
    }

    onComplete?.();
  } catch (error: any) {
    onError?.(error.message || "Failed to stream chat");
  }
}