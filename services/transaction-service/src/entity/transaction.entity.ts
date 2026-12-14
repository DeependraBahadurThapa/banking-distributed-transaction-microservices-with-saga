
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
} from "typeorm";

import { v4 as uuidv4 } from "uuid";
import { TransactionStatus } from "@vbank/constants";

export enum TransactionType {
  TRANSFER = "transfer",
  CREDIT = "credit",
  DEBIT = "debit",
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
export class Transaction {
  @PrimaryGeneratedColumn("increment", { type: "integer" })
  id: number;

  @Column({ name: "user_id", type: "integer", nullable: true })
  userId?: number;

  @Column({ name: "transaction_id", type: "varchar", length: 100, unique: true })
  transactionId: string;

  @Column({ name: "source_account_number", type: "varchar", length: 50 })
  sourceAccountNumber: string;

  @Column({ name: "destination_account_number", type: "varchar", length: 50 })
  destinationAccountNumber: string;

  @Column({
    name: "transaction_type",
    type: "enum",
    enum: TransactionType,
  })
  transactionType: TransactionType;

  @Column({
    name: "status",
    type: "enum",
    enum: TransactionStatus,
    default: TransactionStatus.INITIATED,
  })
  status: TransactionStatus;

  @Column({
    name: "amount",
    type: "decimal",
    precision: 10,
    scale: 2,
    transformer: new DecimalColumnTransformer(),
  })
  amount: number;

  @Column({ name: "note", type: "text", nullable: true })
  note: string;

  @Column({ name: "reference_id", type: "varchar", length: 100, nullable: true })
  referenceId: string;

  @Column({ name: "source_bank_code", type: "varchar", length: 20, nullable: true })
  sourceBankCode?: string;

  @Column({ name: "destination_bank_code", type: "varchar", length: 20, nullable: true })
  destinationBankCode?: string;

  @Column({ name: "is_source_external", type: "boolean", default: false })
  isSourceExternal: boolean;

  @Column({ name: "is_destination_external", type: "boolean", default: false })
  isDestinationExternal: boolean;

  @Column({ name: "is_internal", type: "boolean", default: true })
  isInternal: boolean;

  @Column({ name: "details", type: "text", nullable: true })
  details: string;

  @Column({ name: "completed_at", type: "timestamp", nullable: true })
  completedAt: Date;

  @Column({ name: "source_debited_at", type: "timestamp", nullable: true })
  sourceDebitedAt: Date;

  @Column({ name: "destination_credited_at", type: "timestamp", nullable: true })
  destinationCreditedAt: Date;

  @Column({ name: "compensated_at", type: "timestamp", nullable: true })
  compensatedAt: Date;

  @CreateDateColumn({ name: "created_at", type: "timestamp" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamp" })
  updatedAt: Date;

  @BeforeInsert()
  generateTransactionId(): void {
    const uniquePart = uuidv4().replace(/-/g, "").toUpperCase();
    this.transactionId = `VBNK-${uniquePart}`;
  }
}
