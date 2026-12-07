import { config } from '../config';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: config.databaseUrl });

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Insert default roles
    const roles = ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'PRINCIPAL', 'DEPUTY_PRINCIPAL', 'ACADEMIC_ADMIN', 'HOD', 'TEACHER', 'CLASS_TEACHER', 'ACCOUNTANT', 'LIBRARIAN', 'BOARDING_ADMIN', 'MEDICAL_STAFF', 'TRANSPORT_ADMIN', 'INVENTORY_OFFICER', 'ICT_ADMIN', 'PARENT', 'STUDENT'];
    for (const role of roles) {
      await client.query(
        'INSERT INTO roles (name, description, is_system) VALUES ($1, $2, $3) ON CONFLICT (name) DO NOTHING',
        [role, `${role} role`, true]
      );
    }

    // Insert default permissions
    const permissions = [
      'students.view', 'students.create', 'students.update', 'students.delete', 'students.export',
      'academic.view', 'academic.create', 'academic.update', 'academic.delete',
      'classes.view', 'classes.create', 'classes.update', 'classes.delete',
      'subjects.view', 'subjects.create', 'subjects.update', 'subjects.delete',
      'attendance.view', 'attendance.create', 'attendance.update', 'attendance.export',
      'assessments.view', 'assessments.create', 'assessments.update', 'assessments.delete',
      'marks.view', 'marks.create', 'marks.update', 'marks.export',
      'results.view', 'results.publish', 'results.export',
      'fees.view', 'fees.create', 'fees.update', 'fees.delete',
      'payments.view', 'payments.create', 'payments.update',
      'receipts.view', 'receipts.create', 'receipts.export',
      'finance_reports.view', 'finance_reports.export',
      'announcements.view', 'announcements.create', 'announcements.update', 'announcements.delete', 'announcements.publish',
      'messages.view', 'messages.create',
      'notifications.view', 'notifications.send',
      'users.view', 'users.create', 'users.update', 'users.delete',
      'roles.view', 'roles.create', 'roles.update', 'roles.delete',
      'permissions.view', 'permissions.update',
      'settings.view', 'settings.update',
      'audit_logs.view',
    ];
    for (const perm of permissions) {
      await client.query(
        'INSERT INTO permissions (key, description) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
        [perm, `${perm} permission`]
      );
    }

    await client.query('COMMIT');
    console.log('Seed data inserted successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
