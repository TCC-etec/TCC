import { HttpError } from "../utils/http-error.js";
import { prisma } from "../db/prisma.js";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/jwt.js";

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
  try {
    const existingUser = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });

    if (existingUser) {
      throw new HttpError(409, "USER_ALREADY_EXISTS", "Usuário já existe.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashedPassword,
        isActive: true,
        role: "USER"
      },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        role: true,
        passwordHash: false
      },
    });

    return newUser
  } catch (error: any) {
    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError(500, "REGISTER_FAILED", "Erro ao registrar usuário.");
  }
};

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
