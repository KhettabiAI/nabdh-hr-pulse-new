import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";

export type Role = "ceo" | "hr" | "employee" | "admin";

interface RoleContextType {
  role: Role;
  setRole: (role: Role) => void;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  // Load from localStorage if available, default to "hr"
  const [role, setRoleState] = useState<Role>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("app_role");
      if (saved === "ceo" || saved === "hr" || saved === "employee" || saved === "admin") {
        return saved as Role;
      }
    }
    return "hr";
  });

  const setRole = (newRole: Role) => {
    setRoleState(newRole);
    if (typeof window !== "undefined") {
      localStorage.setItem("app_role", newRole);
    }
  };

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}
