import type { Role } from "@prisma/client";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    Google({
      allowDangerousEmailAccountLinking: true,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;

      const dbUser = await prisma.user.findUnique({
        where: { email: user.email },
        select: { activo: true },
      });

      if (dbUser && !dbUser.activo) {
        return false;
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user.role as Role | undefined) ?? "USER";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (token.id) session.user.id = token.id;
        session.user.role = (token.role as Role | undefined) ?? "USER";
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      if (!user.id) return;
      try {
        await prisma.cliente.upsert({
          where: { usuarioId: user.id },
          update: {},
          create: {
            usuarioId: user.id,
            nombre: user.name ?? user.email?.split("@")[0] ?? "Cliente",
            email: user.email ?? null,
          },
        });
      } catch (error) {
        console.error("Error asegurando registro de cliente:", error);
      }
    },
  },
});
