import "dotenv/config";

import { DataSource } from 'typeorm';
import { User } from './entity/user.entity.js';
import { Credential } from './entity/credential.entity.js';


export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL || "",
  synchronize: true,
  logging: false,
  entities: [User, Credential],
});
