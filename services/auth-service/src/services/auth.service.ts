import jwt from "jsonwebtoken";
import ms from "ms";
import bcrypt from "bcrypt";

import { AppDataSource } from "../data-source.js";
import { config } from "../config/index.js";
import redis from "../config/redis.js";
import { Repository } from "typeorm";
import { Credential } from "../entity/credential.entity.js";
import { User } from "../entity/user.entity.js";
import { createError } from "../utils/index.js";
import { publishUserRegistered } from "../events/producers/userRegistered.producer.js";
import logger from "../config/logger.js";

interface RegisterDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

class AuthService {
  credentialRepository: Repository<Credential>;
  userRepository: Repository<User>;

  constructor() {
    this.credentialRepository = AppDataSource.getRepository(Credential);
    this.userRepository = AppDataSource.getRepository(User);
  }

  async register({ firstName, lastName, email, password }: RegisterDto) {
    const existing = await this.credentialRepository.findOneBy({ email });

    if (existing) {
      throw createError("email already in use", 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = new User();
    user.firstName = firstName;
    user.lastName = lastName;
    user.email = email;

    await this.userRepository.save(user);

    const credential = new Credential();
    credential.email = email;
    credential.passwordHash = passwordHash;
    credential.user = user;

    await this.credentialRepository.save(credential);

    await publishUserRegistered({
      key: user.id?.toString(),
      value: user,
    });

    return user;
  }

  async login(email: string, password: string) {
    const credential = await this.credentialRepository.findOne({
      where: { email },
      relations: { user: true },
    });

    if (!credential) {
      throw createError("invalid credentials", 401);
    }

    const isValidPassword = await bcrypt.compare(
      password,
      credential.passwordHash,
    );

    if (!isValidPassword) {
      throw createError("invalid credentials", 401);
    }

    const token = jwt.sign(
      {
        id: credential.user.id,
        email: credential.email,
        firstName: credential.user.firstName,
        lastName: credential.user.lastName,
      },
      config.JWT_SECRET,
      { expiresIn: config.JWT_EXPIRES_IN as ms.StringValue },
    );

    const key = `auth:${credential.user.id}:${token}`;

    await redis.setex(key, 86400, "true");

    logger.info("Redis session saved", {
      key,
      value: await redis.get(key),
      ttl: await redis.ttl(key),
    });

    return {
      token,
      firstName: credential.user.firstName,
      lastName: credential.user.lastName,
      email: credential.email,
    };
  }

  async logout(userId: number, token: string) {
    await redis.del(`auth:${userId}:${token}`);
  }
}

export default AuthService;
