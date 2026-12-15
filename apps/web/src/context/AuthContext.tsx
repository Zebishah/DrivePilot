import { createContext, useContext } from "react";
import type { ApolloClient, NormalizedCacheObject } from "@apollo/client";
import type { AuthPayload, TempAuthPayload } from "../types/auth";

interface AuthContextType {
  isAuthenticated: boolean;
  isTempAuthenticated: boolean;
  isVerified: boolean;
  user: AuthPayload["user"] | null;
  tempUserData: TempAuthPayload["tempUserData"] | null;
  token: string | null; // ✅ Added token to the context
  login: (authPayload: AuthPayload) => void;
  tempUser: (authPayload: AuthPayload) => void;
  verifyUser: (authPayload: TempAuthPayload) => void;
  logout: () => Promise<void>;
  client: ApolloClient<NormalizedCacheObject>;
  markUserProfileComplete: () => void;
  authLoading: boolean;
  authInitialized: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
