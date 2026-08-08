import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum AuditAction {
  UPDATE_PROFILE = 'UPDATE_PROFILE',
  CHANGE_PASSWORD = 'CHANGE_PASSWORD',
  UPDATE_PREFERENCES = 'UPDATE_PREFERENCES',
  UPLOAD_AVATAR = 'UPLOAD_AVATAR',
  DELETE_ACCOUNT = 'DELETE_ACCOUNT',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
}

export enum AuditResource {
  USER = 'USER',
  PROFILE = 'PROFILE',
  PASSWORD = 'PASSWORD',
  PREFERENCES = 'PREFERENCES',
  AVATAR = 'AVATAR',
}

@Entity('audit_logs')
@Index('idx_audit_logs_user_id', ['user'])
@Index('idx_audit_logs_action', ['action'])
@Index('idx_audit_logs_created_at', ['createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  @Column({ type: 'varchar', length: 100 })
  action: AuditAction;

  @Column({ type: 'varchar', length: 100 })
  resource: AuditResource;

  @Column({ type: 'uuid', nullable: true })
  resourceId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  oldValues: Record<string, any> | null;

  @Column({ type: 'jsonb', nullable: true })
  newValues: Record<string, any> | null;

  @Column({ type: 'varchar', length: 45, nullable: true })
  ipAddress: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  userAgent: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
