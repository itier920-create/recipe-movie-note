import "next-auth";
declare module "next-auth" {
  interface User {
    isGuest: boolean;
    guestExpiresAt?: Date | null;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    isGuest: boolean;
    guestExpiresAt?: number;
  }
}
