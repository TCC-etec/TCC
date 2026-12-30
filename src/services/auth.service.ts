import { HttpError } from "../utils/http-error.js";
import { prisma } from "../db/prisma.js";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/jwt.js";
import { Prisma } from "../generated/prisma/client.js";
import { audit, missing } from "../helpers/registry.helpers.js";

type LoginInput = {
  email: string;
  password: string;
};

type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

type MeInput = {
  userId: string;
};

type PasswordResetInput = {
  userId: string;
  currentPassword: string;
  newPassword: string;
};

export const loginService = async ({ email, password }: LoginInput) => {
  try {
    const userExists = await prisma.user.findUnique({
      where: {
        email: email,
      },
      select: {
        id: true,
        passwordHash: true,
        isActive: true,
      },
    });

    if (!userExists) {
      throw new HttpError(401, "INVALID_CREDENTIALS", "E-mail ou senha incorretos.");
    }

    if (!userExists.isActive) {
      throw new HttpError(401, "INVALID_CREDENTIALS", "E-mail ou senha incorretos.");
    }

    const passwordMatch = await bcrypt.compare(password, userExists.passwordHash);
    if (!passwordMatch) {
      throw new HttpError(401, "INVALID_CREDENTIALS", "E-mail ou senha incorretos.");
    }


    const token = await generateToken({ sub: userExists.id });

    const { passwordHash, ...user } = userExists;
    return { token, user };
  } catch (error: any) {
    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError(500, "LOGIN_FAILED", "Erro ao realizar login.");
  }
};

export const registerService = async ({ name, email, password }: RegisterInput) => {
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    return await prisma.user.create({
      data: { name, email, passwordHash, isActive: true, role: "USER" },
      select: { id: true, name: true, email: true, isActive: true, role: true },
    });
  } catch (error) {
    // P2002: violação de campo único (aqui, o e-mail)
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new HttpError(409, "USER_ALREADY_EXISTS", "Usuário já existe.");
    }
    throw error;
  }
};

export async function deactivateUser(id: string, actor: string) {
  if (id === actor) throw new HttpError(409, "SELF_DEACTIVATION", "Não é possível desativar a própria conta.");
  return prisma.$transaction(async tx => {
    const administrator = await tx.user.findFirst({ where: { id: actor, isActive: true, role: "ADMIN" }, select: { id: true } });
    if (!administrator) throw new HttpError(403, "FORBIDDEN", "Permissão administrativa necessária.");
    const user = await tx.user.findUnique({ where: { id }, select: { role: true, isActive: true } });
    if (!user) throw missing();
    // As contas administrativas iniciais exigem um procedimento institucional próprio.
    if (user.role === "ADMIN") throw new HttpError(409, "ADMIN_PROTECTED", "Contas administrativas exigem procedimento específico.");
    if (!user.isActive) throw new HttpError(409, "ACCOUNT_INACTIVE", "A conta já está desativada.");
    const updated = await tx.user.update({ where: { id }, data: { isActive: false },
      select: { id: true, name: true, role: true, isActive: true } });
    await audit(tx, actor, "DEACTIVATE", "User", id);
    return updated;
  }, { isolationLevel: "Serializable" });
}

export const meService = async ({ userId }: MeInput) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        member: {
          select: {
            id: true,
            fullName: true,
            cpf: true,
            email: true,
            phone: true,
            address: true,
            dateOfBirth: true,
            conferenceId: true,
          },
        },
      },
    });

    if (!user?.member) {
      throw new HttpError(
        404,
        "MEMBER_NOT_FOUND",
        "Cadastro de membro não encontrado."
      );
    }

    return user.member;
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError(
      500,
      "GET_MEMBER_FAILED",
      "Erro ao buscar informações do membro."
    );
  }
};

export const passwordResetService = async ({
  userId,
  currentPassword,
  newPassword,
}: PasswordResetInput) => {
    try{
        const user = await prisma.user.findUnique({
            where: {
                id: userId,
            },
            select: {
                id: true,
                passwordHash: true,
            },
        });

        if(!user){
            throw new HttpError(401, "INVALID_CREDENTIALS", "E-mail ou senha incorretos.");
        }

        const passwordMatch = await bcrypt.compare(currentPassword, user.passwordHash);
        if(!passwordMatch){
            throw new HttpError(401, "INVALID_CREDENTIALS", "E-mail ou senha incorretos.");
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        const userUpdated = await prisma.user.update({
            where: {
                id: user.id,
            },
            data: {
                passwordHash: hashedNewPassword,
            },
            select: {
                id: true,
                email: true,
                name: true,
                isActive: true,
            }
        });
        return {
            message: "Senha alterada com sucesso.",
            user: userUpdated,
         };
    }catch (error: any){
        if (error instanceof HttpError) {
            throw error;
        }

        throw new HttpError(500, "PASSWORD_RESET_FAILED", "Erro ao alterar senha.");
    }
};
