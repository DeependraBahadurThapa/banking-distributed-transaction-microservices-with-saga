import "dotenv/config";
import { DataSource } from 'typeorm';
import { Account } from './entity/account.entity';

console.log(process.env.DATABASE_URL, "db url--->")

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  synchronize: true,
  logging: false,
  entities: [Account],
});
