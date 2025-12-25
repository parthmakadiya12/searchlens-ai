import NextAuth from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    email: string;
    name?: string | null;
    role: string;
    orgId: string;
    orgName: string;
    orgSlug: string;
    subscriptionTier: string;
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      role: string;
      orgId: string;
      orgName: string;
      orgSlug: string;
      subscriptionTier: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    orgId: string;
    orgName: string;
    orgSlug: string;
    subscriptionTier: string;
  }
}
