import "dotenv/config";

import { DataSource } from 'typeorm';
import { User } from './entity/user.entity';
import { Credential } from './entity/credential.entity';

console.log(process.env.DATABASE_URL, "db url--->")

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  synchronize: true,
  logging: false,
  entities: [User, Credential],
});
