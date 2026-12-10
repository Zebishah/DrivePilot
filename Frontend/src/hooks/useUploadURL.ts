import { useMutation } from "@apollo/client";
import { GENERATE_UPLOAD_URL } from "../graphql/mutations/auth";
import { useAuth } from "../context/AuthContext";

interface UploadResponse {
  success: boolean;
  fileUrl?: string;
  message?: string;
}

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const useFileUpload = ({ viaBackend = false } = {}) => {
  const [generateUploadUrl, { loading }] = useMutation(GENERATE_UPLOAD_URL);
  const { user, token } = useAuth();

  const uploadFile = async (
    file: File,
    _userId: string | undefined,
    _role: string | undefined
  ): Promise<UploadResponse> => {
    // Keep the legacy call signature while deliberately ignoring caller-supplied
    // identity; the authenticated server context is authoritative.
    void _userId;
    void _role;
    if (!file) return { success: false, message: "No file selected" };
    if (!user?.id || !user.role) {
      return { success: false, message: "You must be signed in to upload files" };
    }
    if (file.size <= 0 || file.size > 10 * 1024 * 1024) {
      return { success: false, message: "Files must be smaller than 10 MB" };
    }
    if (!ALLOWED_UPLOAD_MIME_TYPES.has(file.type.toLowerCase())) {
      return { success: false, message: "Only PDF, JPEG, PNG, and WebP files are allowed" };
    }

    try {
      if (viaBackend) {
        if (!token) return { success: false, message: "Your session has expired. Please sign in again." };
        const base = new URL(import.meta.env.VITE_APP_BACKEND_URL, window.location.origin);
        base.pathname = base.pathname.replace(/\/graphql\/?$/, "").replace(/\/$/, "") + "/onboarding/documents";
        base.search = "";
        base.hash = "";
        const response = await fetch(base.toString(), {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": file.type },
          body: file,
          signal: AbortSignal.timeout(60_000),
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || !result?.fileUrl) {
          return { success: false, message: typeof result?.message === "string" ? result.message : "The document upload service is unavailable. Please try again." };
        }
        return { success: true, fileUrl: result.fileUrl };
      }
      // Step 1: Get pre-signed URL from backend
      const { data } = await generateUploadUrl({
        variables: {
          userId: user.id,
          role: user.role,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        },
      });

      if (!data?.generateUploadUrl?.uploadUrl) {
        throw new Error("Failed to get upload URL");
      }

      const { uploadUrl, fileUrl } = data.generateUploadUrl;

      // Step 2: Upload the file to S3
      const uploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        signal: AbortSignal.timeout(60_000),
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error(uploadResponse.status === 403 ? "Document storage rejected the upload. Please retry or contact support." : "Document storage could not complete the upload. Please retry.");
      }
      return { success: true, fileUrl };
    } catch (error) {
      if (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name)) return { success: false, message: "The upload timed out. Please try again." };
      if (error instanceof TypeError) return { success: false, message: "Could not connect to document storage. Check your connection and retry." };
      return { success: false, message: error instanceof Error ? error.message : "Document upload failed. Please try again." };
    }
  };

  return { uploadFile, isUploading: loading };
};
