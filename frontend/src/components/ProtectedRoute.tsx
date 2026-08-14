"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "./AuthProvider";

type Props = {
  allowedRoles?: Array<"admin" | "farmer" | "buyer" | "logistics">;
  children: React.ReactNode;
};

export default function ProtectedRoute({ allowedRoles, children }: Props) {
  const router = useRouter();
  const { token, role } = useAuth();
  const isAllowed = Boolean(token && (!allowedRoles || (role && allowedRoles.includes(role))));

  useEffect(() => {
    if (!token) {
      router.replace("/admin/login");
      return;
    }

    if (allowedRoles && role && !allowedRoles.includes(role)) {
      router.replace("/");
      return;
    }
  }, [token, role, allowedRoles, router]);

  if (!isAllowed) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Checking permissions...</p>
      </div>
    );
  }

  return <>{children}</>;
}

