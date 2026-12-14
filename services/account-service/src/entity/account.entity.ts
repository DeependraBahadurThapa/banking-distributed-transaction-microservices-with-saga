
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

export enum AccountType {
  SAVINGS = "savings",
  CURRENT = "current",
}

export enum AccountStatus {
  ACTIVE = "active",
  FROZEN = "frozen",
  CLOSED = "closed",
}

export class DecimalColumnTransformer {
  to(data: number): number {
    return data;
  }

  from(data: string): number {
    return parseFloat(data);
  }
}

@Entity()
export class Account {
  @PrimaryGeneratedColumn("increment", { type: "integer" })
  id: number;

  @Column({ name: "user_id", type: "integer" })
  userId: number;

  @Column({
    name: "account_number",
    type: "varchar",
    length: 15,
    unique: true,
    comment: "Numeric account identifier stored as string",
  })
  accountNumber: string;

  @Column({
    name: "account_name",
    type: "varchar",
    length: 100,
    nullable: true,
  })
  accountName: string;

  @Column({
    name: "account_type",
    type: "enum",
    enum: AccountType,
    default: AccountType.SAVINGS,
  })
  accountType: AccountType;

  @Column({
    name: "account_status",
    type: "enum",
    enum: AccountStatus,
    default: AccountStatus.ACTIVE,
  })
  accountStatus: AccountStatus;

  @Column({
    name: "balance",
    type: "decimal",
    precision: 10,
    scale: 2,
    default: 0,
    transformer: new DecimalColumnTransformer(),
  })
  balance: number;

  @Column({
    name: "currency",
    type: "varchar",
    length: 3,
    default: "INR",
  })
  currency: string;

  @CreateDateColumn({
    name: "created_at",
    type: "timestamp",
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: "updated_at",
    type: "timestamp",
  })
  updatedAt: Date;

  @Column({
    name: "closed_at",
    type: "timestamp",
    nullable: true,
  })
  closedAt: Date;
}
